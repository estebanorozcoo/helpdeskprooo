import apiClient from './apiClient';

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'on_hold' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  slaDeadline?: string;
  firstResponseAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface UpdateTicketInput {
  title?: string;
  description?: string;
  status?: 'open' | 'in_progress' | 'on_hold' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string | null;
}

export interface TicketQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  assignedTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  expiredSLA?: boolean | string;
}

export interface TicketsResponse {
  tickets: Ticket[];
  total: number;
  page: number;
  totalPages: number;
}

export interface TicketStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
}

// Servicio de Tickets
export const ticketsService = {
  // Obtener todos los tickets con filtros y paginación
  getAll: async (params?: TicketQueryParams): Promise<TicketsResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.status) queryParams.set('status', params.status);
    if (params?.priority) queryParams.set('priority', params.priority);
    if (params?.assignedTo) queryParams.set('assignedTo', params.assignedTo);
    if (params?.search) queryParams.set('search', params.search);
    if (params?.sortBy) queryParams.set('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.set('sortOrder', params.sortOrder);
    if (params?.expiredSLA !== undefined) {
      queryParams.set('expiredSLA', params.expiredSLA.toString());
    }

    const response = await apiClient.get<TicketsResponse>(
      `/api/tickets?${queryParams.toString()}`
    );
    return response.data;
  },

  // Obtener un ticket por ID
  getById: async (id: string): Promise<Ticket> => {
    const response = await apiClient.get<Ticket>(`/api/tickets/${id}`);
    return response.data;
  },

  // Crear un nuevo ticket
  create: async (data: CreateTicketInput): Promise<Ticket> => {
    const response = await apiClient.post<Ticket>('/api/tickets', data);
    return response.data;
  },

  // Actualizar un ticket
  update: async (id: string, data: UpdateTicketInput): Promise<Ticket> => {
    const response = await apiClient.put<Ticket>(`/api/tickets/${id}`, data);
    return response.data;
  },

  // Eliminar un ticket
  delete: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/api/tickets/${id}`);
    return response.data;
  },

  // Obtener estadísticas de tickets
  getStats: async (): Promise<TicketStats> => {
    const response = await apiClient.get<TicketStats>('/api/tickets/stats');
    return response.data;
  },
};

export default ticketsService;


