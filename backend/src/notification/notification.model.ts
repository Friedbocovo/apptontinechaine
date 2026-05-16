import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  titre: string;
  message: string;
  lu: boolean;
  data?: Record<string, any>;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  titre: { type: String, required: true },
  message: { type: String, required: true },
  lu: { type: Boolean, default: false },
  data: { type: Schema.Types.Mixed },
}, { timestamps: true });

NotificationSchema.index({ userId: 1, lu: 1 });

const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
export default Notification;
