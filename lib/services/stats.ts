import apiClient from './apiClient';

export interface StatsOverview {
  totalTickets: number;
  totalUsers: number;
  expiredTickets: number;
  ticketsThisMonth: number;
  resolvedThisMonth: number;
}

export interface StatsAverages {
  firstResponse: string;
  resolution: string;
}

export interface AgentPerformance {
  agentName: string;
  agentEmail: string;
  total: number;
  resolved: number;
  avgResponseTime: number;
  resolutionRate: number;
}

export interface TicketPerDay {
  _id: string;
  count: number;
}

export interface StatsResponse {
  overview: StatsOverview;
  ticketsByStatus: Record<string, number>;
  ticketsByPriority: Record<string, number>;
  averages: StatsAverages;
  agentPerformance: AgentPerformance[];
  ticketsPerDay: TicketPerDay[];
}

export interface AdminStats {
  totalUsers: number;
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  onHoldTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  expiredSLA: number;
}

// Servicio de Estadísticas
export const statsService = {
  // Obtener estadísticas generales (para admin/agent)
  getStats: async (): Promise<StatsResponse> => {
    const response = await apiClient.get<StatsResponse>('/api/stats');
    return response.data;
  },

  // Obtener estadísticas del admin
  getAdminStats: async (): Promise<AdminStats> => {
    const response = await apiClient.get<AdminStats>('/api/admin/stats');
    return response.data;
  },
};

export default statsService;


