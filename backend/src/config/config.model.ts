import mongoose, { Document, Schema } from 'mongoose';

export interface IConfig extends Document {
  cle: string;
  valeur: string;
  description?: string;
  updatedAt: Date;
}

const ConfigSchema = new Schema<IConfig>({
  cle: { type: String, required: true, unique: true },
  valeur: { type: String, required: true },
  description: String,
}, { timestamps: true });

const Config = mongoose.model<IConfig>('Config', ConfigSchema);
export default Config;
