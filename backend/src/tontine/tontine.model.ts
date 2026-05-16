import mongoose, { Document, Schema } from 'mongoose';

export interface IReglePenalite {
  delaiJours: number;
  sanction: 'avertissement' | 'augmentation' | 'suppression';
  montantAugmentation?: number;
}

export interface IMembreTontine {
  userId: mongoose.Types.ObjectId;
  nom: string;
  telephone: string;
  ordre: number;
  statut: 'actif' | 'exclu' | 'en_retard' | 'averti';
  aRecu: boolean;
  totalCotise: number;
  nombrePenalites: number;
  dateAdhesion: Date;
}

export interface IHistoriqueTour {
  tourNumero: number;
  beneficiaireId: mongoose.Types.ObjectId;
  montantLibere: number;
  dateLiberation: Date;
  txHash?: string;
}

export interface ITontine extends Document {
  nom: string;
  organisateurId: mongoose.Types.ObjectId;
  organisateurParticipe: boolean;
  montantCotisation: number;
  frequence: 'hebdomadaire' | 'mensuel';
  nombreMaxMembres: number;
  dateDebut: Date;
  ordreAleatoire: boolean;
  statut: 'en_attente' | 'actif' | 'termine' | 'dissous';
  tourActuel: number;
  cagnotteActuelle: number;
  prochaineLiberationDate: Date;
  membres: IMembreTontine[];
  codeInvitation: string;
  reglesPenalites: IReglePenalite[];
  autoritesTelSmsChiffre?: string;
  autoritesEmailChiffre?: string;
  contractAddress?: string;
  txHashCreation?: string;
  chainId?: number;
  fraisPlateforme: number;
  fraisOrganisateur: number;
  historiquesTours: IHistoriqueTour[];
  totalCommissionDTC: number;
  totalCommissionOrga: number;
  dissolutionDemandee: boolean;
  dissolutionRaison?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReglePenaliteSchema = new Schema<IReglePenalite>({
  delaiJours: { type: Number, required: true },
  sanction: { type: String, enum: ['avertissement','augmentation','suppression'], required: true },
  montantAugmentation: Number,
}, { _id: false });

const MembreTontineSchema = new Schema<IMembreTontine>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  nom: { type: String, required: true },
  telephone: { type: String, required: true },
  ordre: { type: Number, required: true },
  statut: { type: String, enum: ['actif','exclu','en_retard','averti'], default: 'actif' },
  aRecu: { type: Boolean, default: false },
  totalCotise: { type: Number, default: 0 },
  nombrePenalites: { type: Number, default: 0 },
  dateAdhesion: { type: Date, default: Date.now },
}, { _id: false });

const HistoriqueTourSchema = new Schema<IHistoriqueTour>({
  tourNumero: Number,
  beneficiaireId: { type: Schema.Types.ObjectId, ref: 'User' },
  montantLibere: Number,
  dateLiberation: Date,
  txHash: String,
}, { _id: false });

const TontineSchema = new Schema<ITontine>({
  nom: { type: String, required: true },
  organisateurId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  organisateurParticipe: { type: Boolean, default: false },
  montantCotisation: { type: Number, required: true },
  frequence: { type: String, enum: ['hebdomadaire','mensuel'], required: true },
  nombreMaxMembres: { type: Number, required: true, min: 2, max: 50 },
  dateDebut: { type: Date, required: true },
  ordreAleatoire: { type: Boolean, default: false },
  statut: { type: String, enum: ['en_attente','actif','termine','dissous'], default: 'en_attente' },
  tourActuel: { type: Number, default: 0 },
  cagnotteActuelle: { type: Number, default: 0 },
  prochaineLiberationDate: Date,
  membres: [MembreTontineSchema],
  codeInvitation: { type: String, required: true, unique: true, index: true },
  reglesPenalites: [ReglePenaliteSchema],
  autoritesTelSmsChiffre: String,
  autoritesEmailChiffre: String,
  contractAddress: String,
  txHashCreation: String,
  chainId: Number,
  fraisPlateforme: { type: Number, default: 1 },
  fraisOrganisateur: { type: Number, default: 1 },
  historiquesTours: [HistoriqueTourSchema],
  totalCommissionDTC: { type: Number, default: 0 },
  totalCommissionOrga: { type: Number, default: 0 },
  dissolutionDemandee: { type: Boolean, default: false },
  dissolutionRaison: String,
}, { timestamps: true });

TontineSchema.index({ organisateurId: 1 });
TontineSchema.index({ codeInvitation: 1 });

const Tontine = mongoose.model<ITontine>('Tontine', TontineSchema);
export default Tontine;
