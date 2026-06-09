import { API_BASE_URL, ENDPOINTS } from '@/constants/api';
import { apiClient } from './apiClient';
import type { Urgencia } from '@/types/urgencia';

export const urgenciasService = {
  getAll: () => apiClient.get<Urgencia[]>(ENDPOINTS.urgencias.list),
  getById: (id: string) => apiClient.get<Urgencia>(ENDPOINTS.urgencias.byId(id)),

  // HU-17: fire-and-forget, no throws
  registrarRutaSolicitada: (id: string, plataforma: 'ios' | 'android' | 'web') => {
    fetch(`${API_BASE_URL}${ENDPOINTS.urgencias.rutaSolicitada(id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plataforma }),
    }).catch(() => {});
  },
};
