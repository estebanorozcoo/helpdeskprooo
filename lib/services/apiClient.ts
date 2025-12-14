import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';


const baseURL = typeof window !== 'undefined' 
  ? '' 
  : process.env.NEXTAUTH_URL || 'http://localhost:3000';

const apiClient: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, 
  withCredentials: true, 
});


apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
   
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);


apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    
    if (error.response) {
      
      const status = error.response.status;
      const data = error.response.data as { error?: string; message?: string };

      switch (status) {
        case 401:
          
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
          break;
        case 403:
          console.error('Acceso denegado:', data.error || data.message);
          break;
        case 404:
          console.error('Recurso no encontrado:', data.error || data.message);
          break;
        case 500:
          console.error('Error del servidor:', data.error || data.message);
          break;
        default:
          console.error('Error en la petición:', data.error || data.message);
      }
    } else if (error.request) {
      
      console.error('Error de conexión: No se recibió respuesta del servidor');
    } else {
      
      console.error('Error al configurar la petición:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;

