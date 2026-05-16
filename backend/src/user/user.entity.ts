import mongoose, { Document, Schema } from 'mongoose';

export interface IKyc {
  statut: 'non_soumis' | 'en_attente' | 'valide' | 'rejete';
  typeDocument?: 'cni' | 'cip' | 'cni_biometrique' | 'passeport';
  documentUrl?: string;
  selfieUrl?: string;
  raisonRejet?: string;
  dateValidation?: Date;
  nombreTentatives: number;
}
export interface IEntreprise {
  statut: 'non_soumis' | 'en_attente' | 'valide' | 'rejete';
  rccmChiffre?: string;
  ifuChiffre?: string;
  documentRccmUrl?: string;
  typeEntreprise?: 'etablissement' | 'societe';
  raisonRejet?: string;
  nombreTentatives: number;
}
export interface IBlacklist {
  estBlackliste: boolean;
  raison?: string;
  dateBlacklist?: Date;
  detteTotal: number;
  detteRemboursee: number;
}
export interface IUser extends Document {
  role: 'membre' | 'organisateur' | 'superadmin';
  statut: 'actif' | 'inactif' | 'suspendu' | 'blackliste';
  telephoneHash: string;
  nomChiffre: string;
  prenomChiffre: string;
  telephoneChiffre: string;
  emailChiffre?: string;
  villeChiffree: string;
  pin: string;
  refreshTokens: string[];
  derniereConnexion: Date;
  photoProfil?: string;
  kyc: IKyc;
  entreprise?: IEntreprise;
  scoreFiabilite: number;
  blacklist: IBlacklist;
  tontinesIds: mongoose.Types.ObjectId[];
  walletAddress?: string;
  otpCode?: string;
  otpExpiry?: Date;
  otpAttempts: number;
  pinResetCode?: string;
  pinResetExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const KycSchema = new Schema<IKyc>({
  statut: { type: String, enum: ['non_soumis','en_attente','valide','rejete'], default: 'non_soumis' },
  typeDocument: { type: String, enum: ['cni','cip','cni_biometrique','passeport'] },
  documentUrl: String,
  selfieUrl: String,
  raisonRejet: String,
  dateValidation: Date,
  nombreTentatives: { type: Number, default: 0 },
}, { _id: false });

const EntrepriseSchema = new Schema<IEntreprise>({
  statut: { type: String, enum: ['non_soumis','en_attente','valide','rejete'], default: 'non_soumis' },
  rccmChiffre: String,
  ifuChiffre: String,
  documentRccmUrl: String,
  typeEntreprise: { type: String, enum: ['etablissement','societe'] },
  raisonRejet: String,
  nombreTentatives: { type: Number, default: 0 },
}, { _id: false });

const BlacklistSchema = new Schema<IBlacklist>({
  estBlackliste: { type: Boolean, default: false },
  raison: String,
  dateBlacklist: Date,
  detteTotal: { type: Number, default: 0 },
  detteRemboursee: { type: Number, default: 0 },
}, { _id: false });

const UserSchema = new Schema<IUser>({
  role: { type: String, enum: ['membre','organisateur','superadmin'], required: true },
  statut: { type: String, enum: ['actif','inactif','suspendu','blackliste'], default: 'inactif' },
  telephoneHash: { type: String, required: true, unique: true },
  nomChiffre: { type: String, required: true },
  prenomChiffre: { type: String, required: true },
  telephoneChiffre: { type: String, required: true },
  emailChiffre: String,
  villeChiffree: { type: String, required: true },
  pin: { type: String, required: true },
  refreshTokens: { type: [String], default: [] },
  derniereConnexion: { type: Date, default: Date.now },
  photoProfil: String,
  kyc: { type: KycSchema, default: () => ({}) },
  entreprise: EntrepriseSchema,
  scoreFiabilite: { type: Number, default: 100, min: 0, max: 100 },
  blacklist: { type: BlacklistSchema, default: () => ({}) },
  tontinesIds: [{ type: Schema.Types.ObjectId, ref: 'Tontine' }],
  walletAddress: String,
  otpCode: String,
  otpExpiry: Date,
  otpAttempts: { type: Number, default: 0 },
  pinResetCode: String,
  pinResetExpiry: Date,
}, { timestamps: true });

UserSchema.index({ telephoneHash: 1 });

const User = mongoose.model<IUser>('User', UserSchema);
export default User;
