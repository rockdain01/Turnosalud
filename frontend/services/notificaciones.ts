import { ENDPOINTS } from '@/constants/api';
import { apiClient } from './apiClient';
import type { Notificacion } from '@/types/notificacion';

export const notificacionesService = {
  getByCodigo: (codigo: string) =>
    apiClient.get<Notificacion[]>(ENDPOINTS.notificaciones.byCodigo(codigo)),
};
