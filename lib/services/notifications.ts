import apiClient from './apiClient';

export interface Notification {
  _id: string;
  userId: string;
  message: string;
  type: string;
  ticketId?: string;
  read: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

// Servicio de Notificaciones
export const notificationsService = {
  // Obtener todas las notificaciones del usuario
  getAll: async (): Promise<NotificationsResponse> => {
    const response = await apiClient.get<NotificationsResponse>('/api/notifications');
    return response.data;
  },

  // Marcar una notificación como leída
  markAsRead: async (id: string): Promise<Notification> => {
    const response = await apiClient.put<Notification>(`/api/notifications/${id}`);
    return response.data;
  },

  // Marcar todas las notificaciones como leídas
  markAllAsRead: async (): Promise<{ message: string }> => {
    const response = await apiClient.put<{ message: string }>('/api/notifications/read-all');
    return response.data;
  },
};

export default notificationsService;


