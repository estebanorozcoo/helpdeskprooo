import apiClient from './apiClient';

export interface UploadResponse {
  url: string;
  filename: string;
}

// Servicio de Upload
export const uploadService = {
  // Subir un archivo
  uploadFile: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<UploadResponse>('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

export default uploadService;


