import Tontine, { ITontine } from './tontine.model';
import User from '../user/user.entity';
import { smsService } from '../utils/sms';
import { decrypt } from '../config/encryption';
import { CODE_INVITATION_PREFIX, TONTINE_MIN_MEMBRES, TONTINE_MAX_MEMBRES } from '../config/constants';
import mongoose from 'mongoose';

const generateCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = CODE_INVITATION_PREFIX;
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
};

const generateUniqueCode = async (): Promise<string> => {
  let code: string;
  let exists: boolean;
  do {
    code = generateCode();
    exists = !!(await Tontine.findOne({ codeInvitation: code }));
  } while (exists);
  return code;
};

export const creerTontine = async (organisateurId: string, data: {
  nom: string; montantCotisation: number; frequence: 'hebdomadaire' | 'mensuel';
  nombreMaxMembres: number; dateDebut: Date; ordreAleatoire: boolean;
  organisateurParticipe: boolean; reglesPenalites: any[];
  autoritesTelSms?: string; autoritesEmail?: string;
}) => {
  const organisateur = await User.findById(organisateurId);
  if (!organisateur) throw new Error('Organisateur non trouvé');
  if (organisateur.kyc.statut !== 'valide') throw new Error('KYC non validé');
  if (data.nombreMaxMembres < TONTINE_MIN_MEMBRES || data.nombreMaxMembres > TONTINE_MAX_MEMBRES) {
    throw new Error(`Entre ${TONTINE_MIN_MEMBRES} et ${TONTINE_MAX_MEMBRES} membres`);
  }

  const codeInvitation = await generateUniqueCode();
  const membres = [];

  if (data.organisateurParticipe) {
    membres.push({
      userId: new mongoose.Types.ObjectId(organisateurId),
      nom: decrypt(organisateur.nomChiffre) + ' ' + decrypt(organisateur.prenomChiffre),
      telephone: decrypt(organisateur.telephoneChiffre),
      ordre: 0,
      statut: 'actif' as const,
      aRecu: false,
      totalCotise: 0,
      nombrePenalites: 0,
      dateAdhesion: new Date(),
    });
  }

  const tontine = new Tontine({
    nom: data.nom,
    organisateurId,
    organisateurParticipe: data.organisateurParticipe,
    montantCotisation: data.montantCotisation,
    frequence: data.frequence,
    nombreMaxMembres: data.nombreMaxMembres,
    dateDebut: data.dateDebut,
    ordreAleatoire: data.ordreAleatoire,
    membres,
    codeInvitation,
    reglesPenalites: data.reglesPenalites,
    autoritesTelSmsChiffre: data.autoritesTelSms,
    autoritesEmailChiffre: data.autoritesEmail,
    fraisPlateforme: 1,
    fraisOrganisateur: 1,
  });

  await tontine.save();
  organisateur.tontinesIds.push(tontine._id as mongoose.Types.ObjectId);
  await organisateur.save();

  return { tontine, codeInvitation };
};

export const getMesTontines = async (userId: string) => {
  return Tontine.find({
    $or: [{ organisateurId: userId }, { 'membres.userId': userId }]
  }).sort({ createdAt: -1 });
};

export const getApercuTontine = async (code: string) => {
  const tontine = await Tontine.findOne({ codeInvitation: code })
    .select('nom montantCotisation frequence nombreMaxMembres membres statut dateDebut organisateurId');
  if (!tontine) throw new Error('Code invalide');
  return {
    nom: tontine.nom,
    montantCotisation: tontine.montantCotisation,
    frequence: tontine.frequence,
    nombreMaxMembres: tontine.nombreMaxMembres,
    nombreMembres: tontine.membres.length,
    statut: tontine.statut,
    dateDebut: tontine.dateDebut,
  };
};

export const rejoindre = async (userId: string, code: string) => {
  const tontine = await Tontine.findOne({ codeInvitation: code });
  if (!tontine) throw new Error('Code invalide');
  if (tontine.statut !== 'en_attente') throw new Error('Tontine non ouverte');
  if (tontine.membres.length >= tontine.nombreMaxMembres) throw new Error('Tontine pleine');
  const dejaPresent = tontine.membres.some(m => m.userId.toString() === userId);
  if (dejaPresent) throw new Error('Déjà membre');

  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  if (user.kyc.statut !== 'valide') throw new Error('KYC non validé');

  tontine.membres.push({
    userId: new mongoose.Types.ObjectId(userId),
    nom: decrypt(user.nomChiffre) + ' ' + decrypt(user.prenomChiffre),
    telephone: decrypt(user.telephoneChiffre),
    ordre: tontine.membres.length,
    statut: 'actif',
    aRecu: false,
    totalCotise: 0,
    nombrePenalites: 0,
    dateAdhesion: new Date(),
  });

  await tontine.save();
  user.tontinesIds.push(tontine._id as mongoose.Types.ObjectId);
  await user.save();

  return tontine;
};

export const getTontineDetails = async (tontineId: string, userId: string) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  const isMember = tontine.membres.some(m => m.userId.toString() === userId);
  const isOrga = tontine.organisateurId.toString() === userId;
  if (!isMember && !isOrga) throw new Error('Accès refusé');
  return tontine;
};

export const definirOrdre = async (tontineId: string, organisateurId: string, ordre: string[]) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  if (tontine.organisateurId.toString() !== organisateurId) throw new Error('Non autorisé');
  if (tontine.statut !== 'en_attente') throw new Error('Tontine déjà active');
  ordre.forEach((userId, index) => {
    const membre = tontine.membres.find(m => m.userId.toString() === userId);
    if (membre) membre.ordre = index;
  });
  tontine.membres.sort((a, b) => a.ordre - b.ordre);
  await tontine.save();
  return tontine;
};

export const inviterParSms = async (tontineId: string, organisateurId: string, telephones: string[]) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  if (tontine.organisateurId.toString() !== organisateurId) throw new Error('Non autorisé');
  const orga = await User.findById(organisateurId);
  const nomOrga = orga ? decrypt(orga.prenomChiffre) : 'Un organisateur';
  await Promise.all(telephones.map(tel =>
    smsService.invitationTontine(tel, tontine.nom, tontine.codeInvitation, nomOrga)
  ));
  return { message: `${telephones.length} invitation(s) envoyée(s)` };
};

export const dissoudre = async (tontineId: string, organisateurId: string, raison: string) => {
  const tontine = await Tontine.findById(tontineId);
  if (!tontine) throw new Error('Tontine non trouvée');
  if (tontine.organisateurId.toString() !== organisateurId) throw new Error('Non autorisé');
  if (!['en_attente','actif'].includes(tontine.statut)) throw new Error('Non dissolvable');
  tontine.statut = 'dissous';
  tontine.dissolutionDemandee = true;
  tontine.dissolutionRaison = raison;
  await tontine.save();
  return { message: 'Tontine dissoute' };
};
