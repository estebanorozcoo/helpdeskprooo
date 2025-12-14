'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  Ticket,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import { formatRelativeTime, statusLabels, getStatusColor } from '@/lib/utils';

interface AdminStats {
  totalUsers: number;
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  onHoldTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  expiredSLA: number;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/admin');
    } else if (status === 'authenticated') {
      if (session?.user?.role !== 'admin') {
        router.push('/');
      } else {
        fetchData();
      }
    }
  }, [status, session]);

  const fetchData = async () => {
    try {
      const statsRes = await fetch('/api/admin/stats');

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return <PageLoader />;
  }

  if (!stats) return null;

  const statCards = [
    {
      label: 'Total Usuarios',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      link: '/admin/users',
    },
    {
      label: 'Total Tickets',
      value: stats.totalTickets,
      icon: Ticket,
      color: 'bg-purple-100 text-purple-600',
      link: '/tickets',
    },
    {
      label: 'Tickets Abiertos',
      value: stats.openTickets,
      icon: AlertCircle,
      color: 'bg-yellow-100 text-yellow-600',
      link: '/tickets?status=open',
    },
    {
      label: 'En Progreso',
      value: stats.inProgressTickets,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      link: '/tickets?status=in_progress',
    },
    {
      label: 'Resueltos',
      value: stats.resolvedTickets,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
      link: '/tickets?status=resolved',
    },
    {
      label: 'SLA Vencido',
      value: stats.expiredSLA,
      icon: TrendingUp,
      color: 'bg-red-100 text-red-600',
      link: '/tickets?expiredSLA=true',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Panel de Administración</h1>
        <p className="text-foreground-secondary mt-1">
          Resumen general del sistema de soporte
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const content = (
            <div className="card p-4 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-foreground-secondary">{stat.label}</p>
            </div>
          );

          return stat.link ? (
            <Link key={index} href={stat.link}>
              {content}
            </Link>
          ) : (
            <div key={index}>{content}</div>
          );
        })}
      </div>

      {/* Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Distribución por Estado</h2>
          <div className="space-y-4">
            {Object.entries({
              open: stats.openTickets,
              in_progress: stats.inProgressTickets,
              on_hold: stats.onHoldTickets,
              resolved: stats.resolvedTickets,
              closed: stats.closedTickets,
            }).map(([status, count]) => {
              const percentage = stats.totalTickets > 0 
                ? Math.round((count / stats.totalTickets) * 100) 
                : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`badge ${getStatusColor(status)}`}>
                      {statusLabels[status]}
                    </span>
                    <span className="text-sm text-foreground-secondary">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-background-tertiary rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/tickets?status=open"
              className="p-4 bg-background-secondary rounded-lg hover:bg-background-tertiary transition-colors"
            >
              <AlertCircle size={24} className="text-yellow-600 mb-2" />
              <p className="font-medium">Ver Abiertos</p>
              <p className="text-sm text-foreground-secondary">{stats.openTickets} tickets</p>
            </Link>
            <Link
              href="/admin/users"
              className="p-4 bg-background-secondary rounded-lg hover:bg-background-tertiary transition-colors"
            >
              <Users size={24} className="text-blue-600 mb-2" />
              <p className="font-medium">Gestionar Usuarios</p>
              <p className="text-sm text-foreground-secondary">{stats.totalUsers} usuarios</p>
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
}

