import { ENDPOINTS } from '@/constants/api';
import { apiClient } from './apiClient';
import type { Urgencia } from '@/types/urgencia';

export const urgenciasService = {
  getAll: () => apiClient.get<Urgencia[]>(ENDPOINTS.urgencias.list),
  getById: (id: string) => apiClient.get<Urgencia>(ENDPOINTS.urgencias.byId(id)),
};
