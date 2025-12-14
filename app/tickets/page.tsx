'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, Filter, Search, X, Ticket as TicketIcon } from 'lucide-react';
import TicketCard from '@/components/ui/TicketCard';
import Pagination from '@/components/ui/Pagination';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import { statusLabels, priorityLabels } from '@/lib/utils';

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: { _id: string; name: string } | null;
  createdBy: { _id: string; name: string };
  attachments?: string[];
  commentsCount?: number;
}

interface Admin {
  _id: string;
  name: string;
  email: string;
}

export default function TicketsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  // Filters state
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    assignedTo: searchParams.get('assignedTo') || '',
    page: parseInt(searchParams.get('page') || '1'),
  });

  const isAdmin = session?.user?.role === 'admin';

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/tickets');
    } else if (status === 'authenticated') {
      fetchTickets();
      if (isAdmin) {
        fetchAdmins();
      }
    }
  }, [status, filters]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', filters.page.toString());
      params.set('limit', '10');
      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.priority) params.set('priority', filters.priority);
      if (filters.assignedTo) params.set('assignedTo', filters.assignedTo);

      const res = await fetch(`/api/tickets?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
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

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      assignedTo: '',
      page: 1,
    });
  };

  const hasActiveFilters = filters.status || filters.priority || filters.assignedTo;

  if (status === 'loading' || (status === 'authenticated' && loading && tickets.length === 0)) {
    return <PageLoader />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {session?.user?.role === 'client' ? 'Mis Tickets' : 'Tickets'}
          </h1>
          <p className="text-foreground-secondary mt-1">
            {session?.user?.role === 'client'
              ? 'Gestiona y da seguimiento a tus solicitudes de soporte'
              : 'Gestiona todos los tickets del sistema'}
          </p>
        </div>
        
        {session?.user?.role === 'client' && (
          <Link href="/tickets/new" className="btn-primary inline-flex items-center gap-2 shrink-0">
            <Plus size={20} />
            Nuevo Ticket
          </Link>
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-tertiary" size={20} />
            <input
              type="text"
              placeholder="Buscar por título o descripción..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              className="input-field pl-11"
            />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-outline flex items-center gap-2 ${hasActiveFilters ? 'border-primary text-primary' : ''}`}
          >
            <Filter size={18} />
            Filtros
            {hasActiveFilters && (
              <span className="w-2 h-2 bg-primary rounded-full" />
            )}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-border animate-slideUp">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Estado</label>
                <select
                  value={filters.status}
                  onChange={(e) => updateFilters({ status: e.target.value })}
                  className="input-field"
                >
                  <option value="">Todos los estados</option>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Prioridad</label>
                <select
                  value={filters.priority}
                  onChange={(e) => updateFilters({ priority: e.target.value })}
                  className="input-field"
                >
                  <option value="">Todas las prioridades</option>
                  {Object.entries(priorityLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Assigned To Filter (only for admin) */}
              {isAdmin && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Asignado a</label>
                  <select
                    value={filters.assignedTo}
                    onChange={(e) => updateFilters({ assignedTo: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Todos los admins</option>
                    {admins.map((admin) => (
                      <option key={admin._id} value={admin._id}>{admin.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 text-sm text-primary hover:text-primary-hover font-medium flex items-center gap-1"
              >
                <X size={16} />
                Limpiar filtros
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-4 bg-background-tertiary rounded w-1/4 mb-2" />
              <div className="h-6 bg-background-tertiary rounded w-3/4 mb-2" />
              <div className="h-4 bg-background-tertiary rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="card p-12 text-center">
          <TicketIcon size={48} className="mx-auto text-foreground-tertiary mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No hay tickets</h3>
          <p className="text-foreground-secondary mb-4">
            {hasActiveFilters
              ? 'No se encontraron tickets con los filtros seleccionados.'
              : session?.user?.role === 'client'
              ? 'Aún no has creado ningún ticket de soporte.'
              : 'No hay tickets en el sistema.'}
          </p>
          {session?.user?.role === 'client' && !hasActiveFilters && (
            <Link href="/tickets/new" className="btn-primary inline-flex items-center gap-2">
              <Plus size={18} />
              Crear primer ticket
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <TicketCard key={ticket._id} ticket={ticket} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

