'use client';

import { useState, useEffect, use } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  User,
  Calendar,
  MessageSquare,
  Shield,
  Edit2,
  AlertCircle,
} from 'lucide-react';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import CommentBox from '@/components/ui/CommentBox';
import {
  formatDate,
  formatRelativeTime,
  statusLabels,
  priorityLabels,
  getStatusColor,
  getPriorityColor,
} from '@/lib/utils';

interface Comment {
  _id: string;
  userId: { _id: string; name: string };
  message: string;
  official: boolean;
  createdAt: string;
}

interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  attachments: string[];
  assignedTo?: { _id: string; name: string; email: string } | null;
  createdBy: { _id: string; name: string; email: string };
  slaDeadline?: string;
  firstResponseAt?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Admin {
  _id: string;
  name: string;
  email: string;
}

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = session?.user?.role === 'admin';

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/auth/login?callbackUrl=/tickets/${id}`);
    } else if (status === 'authenticated') {
      fetchTicket();
      fetchComments();
      if (isAdmin) {
        fetchAdmins();
      }
    }
  }, [status, id]);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError('Ticket no encontrado');
        } else if (res.status === 403) {
          setError('No tienes permiso para ver este ticket');
        } else {
          setError('Error al cargar el ticket');
        }
        return;
      }
      const data = await res.json();
      setTicket(data);
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments/${id}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const res = await fetch('/api/users?role=admin');
      if (res.ok) {
        const data = await res.json();
        setAdmins(data.users);
      }
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const updateTicket = async (field: string, value: string | null) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value }),
      });

      if (res.ok) {
        fetchTicket();
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (status === 'loading' || loading) {
    return <PageLoader />;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">{error}</h2>
        <Link href="/tickets" className="text-primary hover:text-primary-hover font-medium">
          Volver a tickets
        </Link>
      </div>
    );
  }

  if (!ticket) return null;

  const isSLAExpired = ticket.slaDeadline && new Date(ticket.slaDeadline) < new Date() && ticket.status !== 'resolved' && ticket.status !== 'closed';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/tickets"
          className="inline-flex items-center gap-2 text-foreground-secondary hover:text-primary transition-colors mb-4"
        >
          <ArrowLeft size={20} />
          Volver a tickets
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Info */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className={`badge ${getStatusColor(ticket.status)}`}>
                {statusLabels[ticket.status]}
              </span>
              <span className={`badge ${getPriorityColor(ticket.priority)}`}>
                {priorityLabels[ticket.priority]}
              </span>
              {isSLAExpired && (
                <span className="badge bg-red-100 text-red-800">SLA Vencido</span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-4">{ticket.title}</h1>

            <div className="prose prose-sm max-w-none text-foreground-secondary whitespace-pre-wrap">
              {ticket.description}
            </div>

          </div>

          {/* Comments Section */}
          <div className="card">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MessageSquare size={20} />
                Comentarios ({comments.length})
              </h2>
            </div>

            {/* Comments List */}
            <div className="divide-y divide-border">
              {comments.length === 0 ? (
                <div className="p-8 text-center text-foreground-secondary">
                  <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No hay comentarios aún</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className={`p-4 ${comment.official ? 'bg-green-50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary text-secondary flex items-center justify-center font-semibold shrink-0">
                        {comment.userId.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground">{comment.userId.name}</span>
                          {comment.official && (
                            <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                              <Shield size={12} />
                              Oficial
                            </span>
                          )}
                          <span className="text-xs text-foreground-tertiary">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-foreground-secondary whitespace-pre-wrap">{comment.message}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment */}
            {ticket.status !== 'closed' && (
              <div className="p-4 bg-background-secondary">
                <CommentBox ticketId={ticket._id} onCommentAdded={fetchComments} />
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card - Solo para administradores */}
          {isAdmin && (
            <div className="card p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Edit2 size={16} />
                Acciones
              </h3>

              {/* Change Status */}
              <div className="mb-4">
                <label className="block text-sm text-foreground-secondary mb-2">Estado</label>
                <select
                  value={ticket.status}
                  onChange={(e) => updateTicket('status', e.target.value)}
                  disabled={updating}
                  className="input-field"
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Assign Admin */}
              <div>
                <label className="block text-sm text-foreground-secondary mb-2">Asignar a</label>
                <select
                  value={ticket.assignedTo?._id || ''}
                  onChange={(e) => updateTicket('assignedTo', e.target.value || null)}
                  disabled={updating}
                  className="input-field"
                >
                  <option value="">Sin asignar</option>
                  {admins.map((admin) => (
                    <option key={admin._id} value={admin._id}>{admin.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Details Card */}
          <div className="card p-4">
            <h3 className="font-semibold text-foreground mb-4">Detalles</h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <User size={16} className="text-foreground-tertiary" />
                <span className="text-foreground-secondary">Creado por:</span>
                <span className="font-medium">{ticket.createdBy.name}</span>
              </div>

              {ticket.assignedTo && (
                <div className="flex items-center gap-2">
                  <User size={16} className="text-foreground-tertiary" />
                  <span className="text-foreground-secondary">Asignado a:</span>
                  <span className="font-medium">{ticket.assignedTo.name}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-foreground-tertiary" />
                <span className="text-foreground-secondary">Creado:</span>
                <span>{formatDate(ticket.createdAt)}</span>
              </div>

              {ticket.slaDeadline && (
                <div className={`flex items-center gap-2 ${isSLAExpired ? 'text-red-600' : ''}`}>
                  <Clock size={16} className={isSLAExpired ? 'text-red-600' : 'text-foreground-tertiary'} />
                  <span className="text-foreground-secondary">SLA:</span>
                  <span className={isSLAExpired ? 'font-bold' : ''}>{formatDate(ticket.slaDeadline)}</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

