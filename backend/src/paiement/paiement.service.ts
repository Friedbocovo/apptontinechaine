import Paiement from './paiement.model';
import Tontine from '../tontine/tontine.model';
import User from '../user/user.entity';
import { smsService } from '../utils/sms';
import { decrypt } from '../config/encryption';
import mongoose from 'mongoose';

export const initierPaiement = async (userId: string, tontineId: string, methode: string) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  if (tontine.statut !== 'actif') throw new Error('Tontine non active');
  const membre = tontine.membres.find(m => m.userId.toString() === userId);
  if (!membre) throw new Error('Non membre');
  if (membre.statut === 'exclu') throw new Error('Membre exclu');

  const dateEcheance = tontine.prochaineLiberationDate || new Date();
  const ref = `TC-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const paiement = new Paiement({
    tontineId,
    membreId: userId,
    tourNumero: tontine.tourActuel,
    montantDu: tontine.montantCotisation,
    montantTotal: tontine.montantCotisation,
    statut: 'en_attente',
    methodePaiement: methode,
    referenceTransaction: ref,
    dateEcheance,
  });
  await paiement.save();
  return { paiement, referenceTransaction: ref, montant: tontine.montantCotisation };
};

export const confirmerPaiement = async (referenceTransaction: string, txHash?: string) => {
  const paiement = await Paiement.findOne({ referenceTransaction });
  if (!paiement) throw new Error('Paiement non trouvé');
  paiement.statut = 'complete';
  paiement.datePaiement = new Date();
  paiement.montantPaye = paiement.montantDu;
  if (txHash) paiement.txHashBlockchain = txHash;
  await paiement.save();

  const tontine = await Tontine.findById(paiement.tontineId);
  if (tontine) {
    tontine.cagnotteActuelle += paiement.montantPaye;
    await tontine.save();
  }

  const user = await User.findById(paiement.membreId);
  if (user) {
    const tel = decrypt(user.telephoneChiffre);
    const prenom = decrypt(user.prenomChiffre);
    await smsService.paiementConfirme(tel, prenom, paiement.montantPaye, txHash || referenceTransaction);
  }

  return paiement;
};

export const getPaiementsTontine = async (tontineId: string, userId: string) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  const isMember = tontine.membres.some(m => m.userId.toString() === userId);
  const isOrga = tontine.organisateurId.toString() === userId;
  if (!isMember && !isOrga) throw new Error('Accès refusé');
  return Paiement.find({ tontineId }).sort({ createdAt: -1 });
};

export const getHistoriquePaiements = async (userId: string) => {
  return Paiement.find({ membreId: userId }).sort({ createdAt: -1 }).limit(50);
};

export const soumettreMotifRetard = async (paiementId: string, userId: string, motif: string) => {
  const paiement = await Paiement.findById(paiementId);
  if (!paiement) throw new Error('Paiement non trouvé');
  if (paiement.membreId.toString() !== userId) throw new Error('Non autorisé');
  paiement.motifRetard = motif;
  await paiement.save();
  return { message: 'Motif enregistré' };
};

export const rembourserDette = async (userId: string, montant: number) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  if (!user.blacklist.estBlackliste) throw new Error('Non blacklisté');
  if (montant < user.blacklist.detteTotal - user.blacklist.detteRemboursee) {
    throw new Error('Montant insuffisant pour couvrir la dette');
  }
  user.blacklist.detteRemboursee += montant;
  if (user.blacklist.detteRemboursee >= user.blacklist.detteTotal) {
    user.blacklist.estBlackliste = false;
    user.statut = 'actif';
    const tel = decrypt(user.telephoneChiffre);
    const prenom = decrypt(user.prenomChiffre);
    await smsService.blacklistLevee(tel, prenom);
  }
  await user.save();
  return { message: 'Dette remboursée', blacklistLevee: !user.blacklist.estBlackliste };
};
