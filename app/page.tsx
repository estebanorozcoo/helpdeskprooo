'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  Ticket, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import TicketCard from '@/components/ui/TicketCard';

interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
}

interface RecentTicket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: { _id: string; name: string } | null;
  createdBy: { _id: string; name: string };
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<RecentTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchDashboardData();
    } else if (status === 'unauthenticated') {
      setLoading(false);
    }
  }, [status]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ticketsRes] = await Promise.all([
        fetch('/api/tickets/stats'),
        fetch('/api/tickets?limit=5'),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (ticketsRes.ok) {
        const ticketsData = await ticketsRes.json();
        setRecentTickets(ticketsData.tickets);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Landing page para usuarios no autenticados
  if (status === 'unauthenticated') {
    return (
      <div className="min-h-[80vh]">
        {/* Hero Section */}
        <section className="bg-secondary text-white py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/20 px-4 py-2 rounded-full mb-6">
              <div className="text-primary" data-size={20} />
              <span className="text-primary font-medium">Sistema de Soporte Profesional</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Gestiona tus tickets de<br />
              <span className="text-primary">soporte</span> fácilmente
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              HelpDeskPro te permite crear, dar seguimiento y resolver tickets de soporte de manera eficiente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/auth/register" 
                className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2 justify-center"
              >
                Registrarse
                
              </Link>
              <Link 
                href="/auth/login" 
                className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2 justify-center"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 bg-background-secondary">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">
              Todo lo que necesitas para gestionar soporte
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="card p-8 text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Ticket size={32} className="text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Gestión de Tickets</h3>
                <p className="text-foreground-secondary">
                  Crea, actualiza y da seguimiento a todos tus tickets en un solo lugar.
                </p>
              </div>
              <div className="card p-8 text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock size={32} className="text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">SLA Automático</h3>
                <p className="text-foreground-secondary">
                  Control automático de tiempos de respuesta y resolución basado en prioridad.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (status === 'loading' || loading) {
    return <PageLoader />;
  }

  // Dashboard para usuarios autenticados
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          ¡Hola, {session?.user?.name?.split(' ')[0]}! 
        </h1>
        <p className="text-foreground-secondary mt-1">
          {session?.user?.role === 'client' 
            ? 'Aquí puedes ver y gestionar tus tickets de soporte.'
            : 'Aquí está el resumen de actividad del sistema.'}
        </p>
      </div>

      {/* Quick Actions */}
      {session?.user?.role === 'client' && (
        <div className="mb-8">
          <Link 
            href="/tickets/new" 
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus size={20} />
            Crear nuevo ticket
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Ticket size={24} className="text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalTickets}</p>
                <p className="text-sm text-foreground-secondary">Total Tickets</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertCircle size={24} className="text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.openTickets}</p>
                <p className="text-sm text-foreground-secondary">Abiertos</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock size={24} className="text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgressTickets}</p>
                <p className="text-sm text-foreground-secondary">En Progreso</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle size={24} className="text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.resolvedTickets}</p>
                <p className="text-sm text-foreground-secondary">Resueltos</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Tickets */}
      <div className="card">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold">Tickets Recientes</h2>
          <Link 
            href="/tickets" 
            className="text-primary hover:text-primary-hover font-medium text-sm flex items-center gap-1"
          >
            Ver todos
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="p-4">
          {recentTickets.length === 0 ? (
            <div className="text-center py-12">
              <Ticket size={48} className="mx-auto text-foreground-tertiary mb-4" />
              <p className="text-foreground-secondary">No tienes tickets todavía</p>
              {session?.user?.role === 'client' && (
                <Link 
                  href="/tickets/new" 
                  className="btn-primary mt-4 inline-flex items-center gap-2"
                >
                  <Plus size={18} />
                  Crear tu primer ticket
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {recentTickets.map((ticket) => (
                <TicketCard key={ticket._id} ticket={ticket} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
