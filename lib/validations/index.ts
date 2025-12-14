import { z } from 'zod';

// ========== USER VALIDATIONS ==========
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  email: z
    .string()
    .email('Email inválido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña no puede exceder 100 caracteres'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Email inválido'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida'),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres')
    .optional(),
  email: z
    .string()
    .email('Email inválido')
    .optional(),
  role: z
    .enum(['client', 'admin'], 'Rol inválido')
    .optional(),
  isActive: z.boolean().optional(),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña no puede exceder 100 caracteres')
    .optional(),
});

export const createUserSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  email: z
    .string()
    .email('Email inválido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña no puede exceder 100 caracteres'),
  role: z
    .enum(['client', 'admin'], 'Rol inválido'),
});

// ========== TICKET VALIDATIONS ==========
export const createTicketSchema = z.object({
  title: z
    .string()
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(200, 'El título no puede exceder 200 caracteres'),
  description: z
    .string()
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(5000, 'La descripción no puede exceder 5000 caracteres'),
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'], 'Prioridad inválida'),
});

export const updateTicketSchema = z.object({
  title: z
    .string()
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(200, 'El título no puede exceder 200 caracteres')
    .optional(),
  description: z
    .string()
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(5000, 'La descripción no puede exceder 5000 caracteres')
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'], 'Prioridad inválida')
    .optional(),
  status: z
    .enum(['open', 'in_progress', 'on_hold', 'resolved', 'closed'], 'Estado inválido')
    .optional(),
  assignedTo: z
    .string()
    .nullable()
    .optional(),
});

// ========== COMMENT VALIDATIONS ==========
export const createCommentSchema = z.object({
  ticketId: z
    .string()
    .min(1, 'El ID del ticket es requerido'),
  message: z
    .string()
    .min(1, 'El mensaje es requerido')
    .max(3000, 'El mensaje no puede exceder 3000 caracteres'),
  file: z
    .string()
    .url('URL de archivo inválida')
    .optional(),
  official: z
    .boolean()
    .optional()
    .default(false),
});

// ========== QUERY VALIDATIONS ==========
export const ticketQuerySchema = z.object({
  expiredSLA: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  status: z.enum(['open', 'in_progress', 'on_hold', 'resolved', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedTo: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'priority', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type TicketQueryInput = z.infer<typeof ticketQuerySchema>;
