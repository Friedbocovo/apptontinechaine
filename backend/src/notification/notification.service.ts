import Notification from './notification.model';
import { io } from '../main';

export const NOTIFICATION_TYPES = {
  KYC_VALIDE: 'kyc_valide',
  KYC_REJETE: 'kyc_rejete',
  TONTINE_CREEE: 'tontine_creee',
  MEMBRE_REJOINT: 'membre_rejoint',
  COTISATION_PAYEE: 'cotisation_payee',
  COTISATION_EN_RETARD: 'cotisation_en_retard',
  PENALITE_APPLIQUEE: 'penalite_appliquee',
  CAGNOTTE_LIBEREE: 'cagnotte_liberee',
  MEMBRE_EXCLU: 'membre_exclu',
  TONTINE_DISSOUTE: 'tontine_dissoute',
  BLACKLIST_LEVEE: 'blacklist_levee',
  INVITATION_TONTINE: 'invitation_tontine',
  RAPPEL_PAIEMENT: 'rappel_paiement',
  PAIEMENT_CONFIRME: 'paiement_confirme',
  DETTE_ENREGISTREE: 'dette_enregistree',
  ORDRE_DEFINI: 'ordre_defini',
  TONTINE_ACTIVE: 'tontine_active',
  TONTINE_TERMINEE: 'tontine_terminee',
  ENTREPRISE_VALIDEE: 'entreprise_validee',
  ENTREPRISE_REJETEE: 'entreprise_rejetee',
  PHOTO_MISE_A_JOUR: 'photo_mise_a_jour',
  MOTIF_RETARD_RECU: 'motif_retard_recu',
  DISSOLUTION_DEMANDEE: 'dissolution_demandee',
};

export const creerNotification = async (
  userId: string,
  type: string,
  titre: string,
  message: string,
  data?: Record<string, any>
) => {
  const notif = new Notification({ userId, type, titre, message, data });
  await notif.save();
  // Envoyer en temps réel via Socket.io
  io.to(`user:${userId}`).emit('notification', notif);
  return notif;
};

export const getNotifications = async (userId: string, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [notifications, total, nonLues] = await Promise.all([
    Notification.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ userId }),
    Notification.countDocuments({ userId, lu: false }),
  ]);
  return { notifications, total, nonLues, page, pages: Math.ceil(total / limit) };
};

export const marquerLue = async (notifId: string, userId: string) => {
  await Notification.updateOne({ _id: notifId, userId }, { lu: true });
};

export const marquerToutesLues = async (userId: string) => {
  await Notification.updateMany({ userId, lu: false }, { lu: true });
};

export const supprimerNotification = async (notifId: string, userId: string) => {
  await Notification.deleteOne({ _id: notifId, userId });
};
