'use client';

import Link from 'next/link';
import { Calendar, User, MessageSquare, AlertCircle, Paperclip } from 'lucide-react';
import { formatRelativeTime, statusLabels, priorityLabels, getStatusColor, getPriorityColor, truncateText } from '@/lib/utils';

interface TicketCardProps {
  ticket: {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    createdAt: string;
    updatedAt: string;
    assignedTo?: {
      _id: string;
      name: string;
    } | null;
    createdBy: {
      _id: string;
      name: string;
    };
    attachments?: string[];
    commentsCount?: number;
    hasNewComments?: boolean;
  };
}

export default function TicketCard({ ticket }: TicketCardProps) {
  return (
    <Link href={`/tickets/${ticket._id}`}>
      <div className="card p-4 hover:border-primary cursor-pointer transition-all group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`badge ${getStatusColor(ticket.status)}`}>
                {statusLabels[ticket.status]}
              </span>
              <span className={`badge ${getPriorityColor(ticket.priority)}`}>
                {priorityLabels[ticket.priority]}
              </span>
              {ticket.hasNewComments && (
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" title="Nuevos mensajes" />
              )}
            </div>

            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
              {ticket.title}
            </h3>

            <p className="text-sm text-foreground-secondary mt-1 line-clamp-2">
              {truncateText(ticket.description, 120)}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-foreground-tertiary">
              <span className="inline-flex items-center gap-1">
                <Calendar size={14} />
                {formatRelativeTime(ticket.createdAt)}
              </span>

              {ticket.assignedTo && (
                <span className="inline-flex items-center gap-1" title="Asignado a">
                  <User size={14} />
                  {ticket.assignedTo.name}
                </span>
              )}

              {ticket.attachments && ticket.attachments.length > 0 && (
                <span className="inline-flex items-center gap-1" title="Adjuntos">
                  <Paperclip size={14} />
                  {ticket.attachments.length}
                </span>
              )}

              {ticket.commentsCount !== undefined && ticket.commentsCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Comentarios">
                  <MessageSquare size={14} />
                  {ticket.commentsCount}
                </span>
              )}
            </div>
          </div>

          {ticket.priority === 'urgent' && (
            <div className="flex-shrink-0">
              <AlertCircle size={24} className="text-red-500 animate-pulse" />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

