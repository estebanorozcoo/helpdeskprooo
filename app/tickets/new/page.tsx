'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, AlertCircle } from 'lucide-react';
import { createTicketSchema, type CreateTicketInput } from '@/lib/validations';
import { priorityLabels } from '@/lib/utils';
import { PageLoader } from '@/components/ui/LoadingSpinner';

export default function NewTicketPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      priority: 'medium',
    },
  });

  if (status === 'loading') {
    return <PageLoader />;
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login?callbackUrl=/tickets/new');
    return null;
  }

  if (session?.user?.role !== 'client') {
    router.push('/tickets');
    return null;
  }

  const onSubmit = async (data: CreateTicketInput) => {
    try {
      setError(null);

      // Crear ticket
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al crear el ticket');
      }

      const ticket = await res.json();
      router.push(`/tickets/${ticket._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/tickets"
          className="inline-flex items-center gap-2 text-foreground-secondary hover:text-primary transition-colors mb-4"
        >
          <ArrowLeft size={20} />
          Volver a tickets
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Crear Nuevo Ticket</h1>
        <p className="text-foreground-secondary mt-1">
          Completa el formulario para crear una solicitud de soporte
        </p>
      </div>

      {/* Form */}
      <div className="card p-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-600">
            <AlertCircle size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              {...register('title')}
              type="text"
              placeholder="Describe brevemente tu problema"
              className="input-field"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Descripción <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register('description')}
              placeholder="Proporciona todos los detalles relevantes sobre tu problema..."
              rows={6}
              className="input-field resize-none"
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Prioridad <span className="text-red-500">*</span>
            </label>
            <select {...register('priority')} className="input-field">
              {Object.entries(priorityLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            {errors.priority && (
              <p className="text-red-500 text-sm mt-1">{errors.priority.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
            <Link href="/tickets" className="btn-outline">
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                  Creando ticket...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Crear Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

