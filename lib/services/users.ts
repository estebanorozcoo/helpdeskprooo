import apiClient from './apiClient';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'client' | 'admin';
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: 'client' | 'admin';
  isActive?: boolean;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: 'client' | 'admin';
  isActive?: boolean;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateUserResponse {
  user: Omit<User, 'updatedAt'>;
}

// Servicio de Usuarios
export const usersService = {
  // Obtener todos los usuarios con filtros y paginación
  getAll: async (params?: UserQueryParams): Promise<UsersResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.search) queryParams.set('search', params.search);
    if (params?.role) queryParams.set('role', params.role);

    const response = await apiClient.get<UsersResponse>(
      `/api/users?${queryParams.toString()}`
    );
    return response.data;
  },

  // Obtener un usuario por ID
  getById: async (id: string): Promise<User> => {
    const response = await apiClient.get<User>(`/api/users/${id}`);
    return response.data;
  },

  // Crear un nuevo usuario
  create: async (data: CreateUserInput): Promise<CreateUserResponse> => {
    const response = await apiClient.post<CreateUserResponse>('/api/users', data);
    return response.data;
  },

  // Actualizar un usuario
  update: async (id: string, data: UpdateUserInput): Promise<User> => {
    const response = await apiClient.put<User>(`/api/users/${id}`, data);
    return response.data;
  },

  // Eliminar un usuario
  delete: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/api/users/${id}`);
    return response.data;
  },
};

export default usersService;


