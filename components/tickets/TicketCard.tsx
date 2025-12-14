'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { MessageSquare, Paperclip, Clock, User } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../ui/Badge';

interface TicketUser {
  _id: string;
  name: string;
  email: string;
}

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdBy: TicketUser;
  assignedTo?: TicketUser;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
}

interface TicketCardProps {
  ticket: Ticket;
  showAssignee?: boolean;
  hasNewMessages?: boolean;
}

export default function TicketCard({ ticket, showAssignee = true, hasNewMessages = false }: TicketCardProps) {
  return (
    <Link href={`/tickets/${ticket._id}`}>
      <div className="card p-5 hover:border-[#fbbf24] cursor-pointer group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {/* Title */}
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 truncate group-hover:text-[#f59e0b] transition-colors">
                {ticket.title}
              </h3>
              {hasNewMessages && (
                <span className="w-2 h-2 bg-[#fbbf24] rounded-full animate-pulse" />
              )}
            </div>
            
            {/* Description preview */}
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
              {ticket.description}
            </p>
            
            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
          </div>
          
          {/* Right side info */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-xs text-gray-400">
              #{ticket._id.slice(-6).toUpperCase()}
            </span>
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            {/* Creator */}
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span className="truncate max-w-[100px]">{ticket.createdBy.name}</span>
            </div>
            
            {/* Assignee */}
            {showAssignee && ticket.assignedTo && (
              <div className="flex items-center gap-1 text-[#f59e0b]">
                <span className="text-gray-400">→</span>
                <span className="truncate max-w-[100px]">{ticket.assignedTo.name}</span>
              </div>
            )}
            
            {/* Attachments */}
            {ticket.attachments.length > 0 && (
              <div className="flex items-center gap-1">
                <Paperclip className="w-4 h-4" />
                <span>{ticket.attachments.length}</span>
              </div>
            )}
          </div>
          
          {/* Time */}
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>
              {formatDistanceToNow(new Date(ticket.updatedAt), {
                addSuffix: true,
                locale: es,
              })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// Skeleton loader para el TicketCard
export function TicketCardSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-full mt-2" />
          <div className="h-4 bg-gray-200 rounded w-2/3 mt-1" />
          <div className="flex gap-2 mt-3">
            <div className="h-6 w-20 bg-gray-200 rounded-full" />
            <div className="h-6 w-16 bg-gray-200 rounded-full" />
            <div className="h-6 w-18 bg-gray-200 rounded-full" />
          </div>
        </div>
        <div className="h-4 w-16 bg-gray-200 rounded" />
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
        <div className="flex gap-4">
          <div className="h-4 w-24 bg-gray-200 rounded" />
          <div className="h-4 w-24 bg-gray-200 rounded" />
        </div>
        <div className="h-4 w-20 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

