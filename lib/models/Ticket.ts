import mongoose, { Schema, Document, Model } from 'mongoose';

export type TicketStatus = 'open' | 'in_progress' | 'on_hold' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ITicket extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  attachments: string[];
  assignedTo: mongoose.Types.ObjectId | null;
  createdBy: mongoose.Types.ObjectId;
  slaDeadline?: Date;
  firstResponseAt?: Date;
  resolvedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
  {
    title: {
      type: String,
      required: [true, 'El título es requerido'],
      trim: true,
      maxlength: [200, 'El título no puede exceder 200 caracteres'],
    },
    description: {
      type: String,
      required: [true, 'La descripción es requerida'],
      maxlength: [5000, 'La descripción no puede exceder 5000 caracteres'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'on_hold', 'resolved', 'closed'],
      default: 'open',
    },
    attachments: [{
      type: String,
    }],
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    slaDeadline: {
      type: Date,
    },
    firstResponseAt: {
      type: Date,
    },
    resolvedAt: {
      type: Date,
    },
    closedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Middleware para calcular SLA cuando se crea
TicketSchema.pre('save', function () {
  if (this.isNew) {
    // Calcular SLA basado en prioridad
    const slaHours: Record<TicketPriority, number> = {
      urgent: 4,
      high: 8,
      medium: 24,
      low: 48,
    };
    
    const deadline = new Date();
    deadline.setHours(deadline.getHours() + slaHours[this.priority]);
    this.slaDeadline = deadline;
  }
});

// Índices para búsquedas eficientes
TicketSchema.index({ status: 1 });
TicketSchema.index({ priority: 1 });
TicketSchema.index({ createdBy: 1 });
TicketSchema.index({ assignedTo: 1 });
TicketSchema.index({ createdAt: -1 });
TicketSchema.index({ slaDeadline: 1 });

const Ticket: Model<ITicket> = mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema);

export default Ticket;
