import User from '../user/user.entity';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary';
import { decryptUrl, decrypt } from '../config/encryption';

export const soumettreKyc = async (
  userId: string,
  documentBuffer: Buffer,
  selfieBuffer: Buffer,
  typeDocument: string,
  documentMimetype?: string,
  selfieMimetype?: string
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  if (user.kyc.statut === 'valide') throw new Error('KYC déjà validé');

  const [docResult, selfieResult] = await Promise.all([
    uploadToCloudinary(documentBuffer, 'kyc/documents', `doc_${userId}`, documentMimetype),
    uploadToCloudinary(selfieBuffer, 'kyc/selfies', `selfie_${userId}`, selfieMimetype),
  ]);

  user.kyc = {
    statut: 'en_attente',
    typeDocument: typeDocument as any,
    documentUrl: docResult.encryptedUrl,
    selfieUrl: selfieResult.encryptedUrl,
    nombreTentatives: user.kyc.nombreTentatives + 1,
  };
  // Selfie devient la photo de profil par défaut
  user.photoProfil = selfieResult.url;
  await user.save();
  return { message: 'KYC soumis avec succès', statut: 'en_attente' };
};

export const soumettreEntreprise = async (
  userId: string,
  documentBuffer: Buffer,
  rccm: string,
  ifu: string,
  typeEntreprise: string,
  documentMimetype?: string
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  if (user.role !== 'organisateur') throw new Error('Réservé aux organisateurs');
  if (user.entreprise?.statut === 'valide') throw new Error('Entreprise déjà validée');

  const docResult = await uploadToCloudinary(documentBuffer, 'kyc/entreprise', `rccm_${userId}`, documentMimetype);

  user.entreprise = {
    statut: 'en_attente',
    rccmChiffre: rccm,
    ifuChiffre: ifu,
    documentRccmUrl: docResult.encryptedUrl,
    typeEntreprise: typeEntreprise as any,
    nombreTentatives: (user.entreprise?.nombreTentatives || 0) + 1,
  };
  await user.save();
  return { message: 'Dossier entreprise soumis', statut: 'en_attente' };
};

export const getStatutKyc = async (userId: string) => {
  const user = await User.findById(userId).select('kyc entreprise role');
  if (!user) throw new Error('Utilisateur non trouvé');
  return { kyc: user.kyc, entreprise: user.entreprise, role: user.role };
};

export const updatePhotoProfil = async (userId: string, photoBuffer: Buffer) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  const result = await uploadToCloudinary(photoBuffer, 'profils', `profil_${userId}`);
  user.photoProfil = result.url;
  await user.save();
  return { photoProfil: result.url };
};

export const getListeKycEnAttente = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const users = await User.find({ 'kyc.statut': 'en_attente' })
    .select('_id nomChiffre prenomChiffre telephoneChiffre villeChiffree role kyc createdAt')
    .skip(skip).limit(limit).sort({ createdAt: 1 });
  const total = await User.countDocuments({ 'kyc.statut': 'en_attente' });
  return {
    users: users.map(u => ({
      _id: u._id,
      nom: decrypt(u.nomChiffre),
      prenom: decrypt(u.prenomChiffre),
      telephone: decrypt(u.telephoneChiffre),
      ville: decrypt(u.villeChiffree),
      role: u.role,
      kyc: {
        statut: u.kyc.statut,
        typeDocument: u.kyc.typeDocument,
        nombreTentatives: u.kyc.nombreTentatives,
        raisonRejet: u.kyc.raisonRejet,
        dateValidation: u.kyc.dateValidation,
        documentUrl: u.kyc.documentUrl ? decryptUrl(u.kyc.documentUrl) : null,
        selfieUrl: u.kyc.selfieUrl ? decryptUrl(u.kyc.selfieUrl) : null,
      },
      createdAt: u.createdAt,
    })),
    total, page, pages: Math.ceil(total / limit),
  };
};

export const validerKyc = async (userId: string, adminId: string) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  user.kyc.statut = 'valide';
  user.kyc.dateValidation = new Date();
  user.statut = 'actif';
  await user.save();
  return { message: 'KYC validé' };
};

export const rejeterKyc = async (userId: string, raison: string) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('Utilisateur non trouvé');
  user.kyc.statut = 'rejete';
  user.kyc.raisonRejet = raison;
  await user.save();
  return { message: 'KYC rejeté' };
};
