import bcrypt from 'bcryptjs';
import User from '../user/user.entity';
import { encrypt, decrypt, hashPhone } from '../config/encryption';
import { generateTokens, verifyRefreshToken, MAX_REFRESH_TOKENS } from './jwt.strategy';
import { OTP_EXPIRY_MINUTES, MAX_OTP_ATTEMPTS, SCORE_FIABILITE_DEFAULT } from '../config/constants';

const generateOTP = (): string => Math.floor(100000 + Math.random() * 900000).toString();

export const envoyerCode = async (telephone: string): Promise<void> => {
  const telephoneHash = hashPhone(telephone);
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  // Chercher un utilisateur existant ou créer un document temporaire
  const existing = await User.findOne({ telephoneHash });
  if (existing) {
    await User.updateOne({ telephoneHash }, { otpCode: otp, otpExpiry, otpAttempts: 0 });
  } else {
    // Stocker l'OTP dans un document temporaire pour les nouveaux utilisateurs
    await User.findOneAndUpdate(
      { telephoneHash },
      {
        telephoneHash,
        telephoneChiffre: encrypt(telephone),
        otpCode: otp,
        otpExpiry,
        otpAttempts: 0,
        role: 'membre',
        nomChiffre: '',
        prenomChiffre: '',
        villeChiffree: '',
        pin: '',
      },
      { upsert: true, new: true }
    );
  }
  console.log('OTP pour', telephone, ':', otp);
};

export const verifierCode = async (telephone: string, code: string): Promise<boolean> => {
  const telephoneHash = hashPhone(telephone);
  const user = await User.findOne({ telephoneHash });
  if (!user) return false;
  if (user.otpAttempts >= MAX_OTP_ATTEMPTS) throw new Error('Trop de tentatives');
  if (!user.otpCode || !user.otpExpiry) return false;
  if (new Date() > user.otpExpiry) throw new Error('Code expiré');
  if (user.otpCode !== code) {
    await User.updateOne({ telephoneHash }, { $inc: { otpAttempts: 1 } });
    return false;
  }
  await User.updateOne({ telephoneHash }, { otpCode: undefined, otpExpiry: undefined, otpAttempts: 0 });
  return true;
};

export const inscription = async (data: {
  telephone: string; nom: string; prenom: string;
  ville: string; pin: string; role: 'membre' | 'organisateur'; email?: string;
}) => {
  const telephoneHash = hashPhone(data.telephone);
  const pinHash = await bcrypt.hash(data.pin, 12);

  // Mettre à jour le document temporaire créé lors de l'OTP
  const user = await User.findOneAndUpdate(
    { telephoneHash },
    {
      role: data.role,
      nomChiffre: encrypt(data.nom),
      prenomChiffre: encrypt(data.prenom),
      telephoneChiffre: encrypt(data.telephone),
      emailChiffre: data.email ? encrypt(data.email) : undefined,
      villeChiffree: encrypt(data.ville),
      pin: pinHash,
      scoreFiabilite: SCORE_FIABILITE_DEFAULT,
      statut: 'inactif',
      kyc: { statut: 'non_soumis', nombreTentatives: 0 },
      blacklist: { estBlackliste: false, detteTotal: 0, detteRemboursee: 0 },
    },
    { upsert: true, new: true }
  );

  if (!user) throw new Error('Erreur lors de la création du compte');

  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role);
  user.refreshTokens = [refreshToken];
  user.derniereConnexion = new Date();
  await user.save();
  return { accessToken, refreshToken, user: formatUser(user) };
};

export const connexion = async (telephone: string, pin: string) => {
  const telephoneHash = hashPhone(telephone);
  const user = await User.findOne({ telephoneHash });
  if (!user) throw new Error('Identifiants incorrects');
  if (user.statut === 'suspendu') throw new Error('Compte suspendu');
  if (user.statut === 'blackliste') throw new Error('Compte blacklisté');
  const pinOk = await bcrypt.compare(pin, user.pin);
  if (!pinOk) throw new Error('Identifiants incorrects');
  const { accessToken, refreshToken } = generateTokens(user._id.toString(), user.role);
  const tokens = [...user.refreshTokens, refreshToken].slice(-MAX_REFRESH_TOKENS);
  user.refreshTokens = tokens;
  user.derniereConnexion = new Date();
  user.statut = 'actif';
  await user.save();
  return { accessToken, refreshToken, user: formatUser(user) };
};

export const refreshTokens = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.id);
  if (!user || !user.refreshTokens.includes(refreshToken)) throw new Error('Token invalide');
  const { accessToken, refreshToken: newRefresh } = generateTokens(user._id.toString(), user.role);
  user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
  user.refreshTokens = [...user.refreshTokens, newRefresh].slice(-MAX_REFRESH_TOKENS);
  await user.save();
  return { accessToken, refreshToken: newRefresh };
};

export const deconnexion = async (userId: string, refreshToken: string): Promise<void> => {
  await User.updateOne({ _id: userId }, { $pull: { refreshTokens: refreshToken } });
};

export const getProfile = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  return formatUser(user);
};

export const pinOublieEnvoyerCode = async (telephone: string): Promise<void> => {
  const telephoneHash = hashPhone(telephone);
  const user = await User.findOne({ telephoneHash });
  if (!user) throw new Error('Numéro non trouvé');
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  user.pinResetCode = otp;
  user.pinResetExpiry = otpExpiry;
  await user.save();
  console.log('Reset OTP pour', telephone, ':', otp);
};

export const pinOublieVerifierCode = async (telephone: string, code: string): Promise<boolean> => {
  const telephoneHash = hashPhone(telephone);
  const user = await User.findOne({ telephoneHash });
  if (!user || !user.pinResetCode || !user.pinResetExpiry) return false;
  if (new Date() > user.pinResetExpiry) throw new Error('Code expiré');
  return user.pinResetCode === code;
};

export const pinOublieNouveauPin = async (telephone: string, code: string, newPin: string): Promise<void> => {
  const telephoneHash = hashPhone(telephone);
  const user = await User.findOne({ telephoneHash });
  if (!user || !user.pinResetCode || user.pinResetCode !== code) throw new Error('Code invalide');
  if (user.pinResetExpiry && new Date() > user.pinResetExpiry) throw new Error('Code expiré');
  user.pin = await bcrypt.hash(newPin, 12);
  user.pinResetCode = undefined;
  user.pinResetExpiry = undefined;
  user.refreshTokens = [];
  await user.save();
};

const formatUser = (user: any) => ({
  id: user._id,
  role: user.role,
  statut: user.statut,
  nom: decrypt(user.nomChiffre),
  prenom: decrypt(user.prenomChiffre),
  telephone: decrypt(user.telephoneChiffre),
  email: user.emailChiffre ? decrypt(user.emailChiffre) : undefined,
  ville: decrypt(user.villeChiffree),
  photoProfil: user.photoProfil,
  kyc: user.kyc,
  entreprise: user.entreprise,
  scoreFiabilite: user.scoreFiabilite,
  blacklist: user.blacklist,
  walletAddress: user.walletAddress,
  derniereConnexion: user.derniereConnexion,
  createdAt: user.createdAt,
});
