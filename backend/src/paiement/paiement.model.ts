import mongoose, { Document, Schema } from 'mongoose';

export interface IPenaliteAppliquee {
  type: string;
  montant: number;
  date: Date;
}

export interface IPaiement extends Document {
  tontineId: mongoose.Types.ObjectId;
  membreId: mongoose.Types.ObjectId;
  tourNumero: number;
  montantDu: number;
  montantPaye: number;
  montantPenalite: number;
  montantAugmentation: number;
  montantTotal: number;
  statut: 'en_attente' | 'partiel' | 'complete' | 'en_retard' | 'exclu';
  methodePaiement: 'mtn_momo' | 'moov_money' | 'simulation';
  referenceTransaction?: string;
  txHashBlockchain?: string;
  motifRetard?: string;
  justificatifRetardUrl?: string;
  dateEcheance: Date;
  datePaiement?: Date;
  penalitesAppliquees: IPenaliteAppliquee[];
  joursRetard: number;
  createdAt: Date;
  updatedAt: Date;
}

const PenaliteSchema = new Schema<IPenaliteAppliquee>({
  type: String,
  montant: Number,
  date: { type: Date, default: Date.now },
}, { _id: false });

const PaiementSchema = new Schema<IPaiement>({
  tontineId: { type: Schema.Types.ObjectId, ref: 'Tontine', required: true },
  membreId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tourNumero: { type: Number, required: true },
  montantDu: { type: Number, required: true },
  montantPaye: { type: Number, default: 0 },
  montantPenalite: { type: Number, default: 0 },
  montantAugmentation: { type: Number, default: 0 },
  montantTotal: { type: Number, default: 0 },
  statut: { type: String, enum: ['en_attente','partiel','complete','en_retard','exclu'], default: 'en_attente' },
  methodePaiement: { type: String, enum: ['mtn_momo','moov_money','simulation'] },
  referenceTransaction: String,
  txHashBlockchain: String,
  motifRetard: String,
  justificatifRetardUrl: String,
  dateEcheance: { type: Date, required: true },
  datePaiement: Date,
  penalitesAppliquees: [PenaliteSchema],
  joursRetard: { type: Number, default: 0 },
}, { timestamps: true });

PaiementSchema.index({ tontineId: 1, tourNumero: 1 });
PaiementSchema.index({ membreId: 1 });

const Paiement = mongoose.model<IPaiement>('Paiement', PaiementSchema);
export default Paiement;
