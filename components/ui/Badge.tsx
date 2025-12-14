'use client';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-[#fef3c7] text-[#92400e]',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span
      className={`
        inline-flex items-center font-semibold rounded-full
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

// Helper components for specific badges
export function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    open: { label: 'Abierto', variant: 'info' },
    in_progress: { label: 'En Progreso', variant: 'warning' },
    on_hold: { label: 'En Espera', variant: 'default' },
    resolved: { label: 'Resuelto', variant: 'success' },
    closed: { label: 'Cerrado', variant: 'default' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const priorityConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    low: { label: 'Baja', variant: 'info' },
    medium: { label: 'Media', variant: 'warning' },
    high: { label: 'Alta', variant: 'error' },
    urgent: { label: 'Urgente', variant: 'error' },
  };

  const config = priorityConfig[priority] || { label: priority, variant: 'default' };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  const roleConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    client: { label: 'Cliente', variant: 'default' },
    admin: { label: 'Admin', variant: 'primary' },
  };

  const config = roleConfig[role] || { label: role, variant: 'default' };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}


