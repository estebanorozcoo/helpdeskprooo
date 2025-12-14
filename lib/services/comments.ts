import apiClient from './apiClient';

export interface Comment {
  _id: string;
  ticketId: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  message: string;
  file?: string;
  official?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentInput {
  ticketId: string;
  message: string;
  file?: string;
  official?: boolean;
}

export interface CommentsResponse {
  comments: Comment[];
}

// Servicio de Comentarios
export const commentsService = {
  // Crear un nuevo comentario
  create: async (data: CreateCommentInput): Promise<Comment> => {
    const response = await apiClient.post<Comment>('/api/comments', data);
    return response.data;
  },

  // Obtener comentarios de un ticket
  getByTicketId: async (ticketId: string): Promise<Comment[]> => {
    const response = await apiClient.get<CommentsResponse>(`/api/comments/${ticketId}`);
    return response.data.comments;
  },
};

export default commentsService;


