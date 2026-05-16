import User from '../user/user.entity';
import Tontine from '../tontine/tontine.model';
import Paiement from '../paiement/paiement.model';
import bcrypt from 'bcryptjs';
import { generateTokens } from '../auth/jwt.strategy';
import { decrypt } from '../config/encryption';

export const loginAdmin = async (email: string, password: string) => {
  const secret = process.env.SUPER_ADMIN_SECRET;
  if (!secret) throw new Error('Super admin non configuré');
  // Vérification simple email/password via env
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@tontinechain.com';
  if (email !== adminEmail) throw new Error('Identifiants incorrects');
  const ok = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH || '');
  if (!ok) throw new Error('Identifiants incorrects');
  const { accessToken } = generateTokens('superadmin', 'superadmin');
  return { accessToken };
};

export const getDashboardStats = async () => {
  const [totalUtilisateurs, totalTontines, kycEnAttente, tontinesActives] = await Promise.all([
    User.countDocuments(),
    Tontine.countDocuments(),
    User.countDocuments({ 'kyc.statut': 'en_attente' }),
    Tontine.countDocuments({ statut: 'actif' }),
  ]);
  const revenusDTC = await Tontine.aggregate([
    { $group: { _id: null, total: { $sum: '$totalCommissionDTC' } } }
  ]);
  return {
    totalUtilisateurs, totalTontines, kycEnAttente, tontinesActives,
    revenusDTC: revenusDTC[0]?.total || 0,
  };
};

export const getUtilisateurs = async (page = 1, limit = 20, search?: string) => {
  const skip = (page - 1) * limit;
  const query: any = {};
  const users = await User.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
  const total = await User.countDocuments(query);
  return {
    users: users.map(u => ({
      id: u._id, role: u.role, statut: u.statut,
      nom: decrypt(u.nomChiffre), prenom: decrypt(u.prenomChiffre),
      telephone: decrypt(u.telephoneChiffre),
      kyc: u.kyc, scoreFiabilite: u.scoreFiabilite,
      createdAt: u.createdAt,
    })),
    total, page, pages: Math.ceil(total / limit),
  };
};

export const getUtilisateurDetail = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  const tontines = await Tontine.find({ 'membres.userId': userId }).select('nom statut montantCotisation');
  return {
    id: user._id, role: user.role, statut: user.statut,
    nom: decrypt(user.nomChiffre), prenom: decrypt(user.prenomChiffre),
    telephone: decrypt(user.telephoneChiffre),
    email: user.emailChiffre ? decrypt(user.emailChiffre) : undefined,
    ville: decrypt(user.villeChiffree),
    kyc: user.kyc, entreprise: user.entreprise,
    scoreFiabilite: user.scoreFiabilite, blacklist: user.blacklist,
    tontines, createdAt: user.createdAt,
  };
};

export const suspendreUtilisateur = async (userId: string) => {
  await User.updateOne({ _id: userId }, { statut: 'suspendu' });
};

export const activerUtilisateur = async (userId: string) => {
  await User.updateOne({ _id: userId }, { statut: 'actif' });
};

export const blacklisterUtilisateur = async (userId: string, raison: string) => {
  await User.updateOne({ _id: userId }, {
    statut: 'blackliste',
    'blacklist.estBlackliste': true,
    'blacklist.raison': raison,
    'blacklist.dateBlacklist': new Date(),
  });
};

export const getToutesLesTontines = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const tontines = await Tontine.find().skip(skip).limit(limit).sort({ createdAt: -1 });
  const total = await Tontine.countDocuments();
  return { tontines, total, page, pages: Math.ceil(total / limit) };
};

export const getIncidents = async () => {
  return Paiement.find({ statut: 'en_retard', joursRetard: { $gt: 0 } })
    .populate('tontineId', 'nom').populate('membreId', 'nomChiffre prenomChiffre')
    .sort({ joursRetard: -1 }).limit(50);
};

export const getRevenus = async () => {
  const result = await Tontine.aggregate([
    { $group: { _id: null, totalDTC: { $sum: '$totalCommissionDTC' }, totalOrga: { $sum: '$totalCommissionOrga' } } }
  ]);
  return result[0] || { totalDTC: 0, totalOrga: 0 };
};
