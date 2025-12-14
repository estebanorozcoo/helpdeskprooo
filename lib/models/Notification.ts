import mongoose, { Schema, Document, Model } from 'mongoose';

export type NotificationType = 'ticket_created' | 'ticket_assigned' | 'ticket_updated' | 'comment_added' | 'status_changed' | 'sla_warning' | 'ticket_closed';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  message: string;
  type: NotificationType;
  ticketId?: mongoose.Types.ObjectId;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El ID del usuario es requerido'],
    },
    message: {
      type: String,
      required: [true, 'El mensaje es requerido'],
      maxlength: [500, 'El mensaje no puede exceder 500 caracteres'],
    },
    type: {
      type: String,
      enum: ['ticket_created', 'ticket_assigned', 'ticket_updated', 'comment_added', 'status_changed', 'sla_warning', 'ticket_closed'],
      required: true,
    },
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: 'Ticket',
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Índices
NotificationSchema.index({ userId: 1, read: 1 });
NotificationSchema.index({ createdAt: -1 });

const Notification: Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);

export default Notification;
