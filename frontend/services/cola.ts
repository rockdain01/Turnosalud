import { ENDPOINTS } from '@/constants/api';
import { apiClient } from './apiClient';
import type {
  PacienteCola,
  IngresarColaPayload,
  IngresarColaResponse,
  ActualizarColaResponse,
  AumentarEsperaPayload,
} from '@/types/cola';
import type { UrgenciaColaResumen } from '@/types/urgencia';

export const colaService = {
  ingresar: (payload: IngresarColaPayload) =>
    apiClient.post<IngresarColaResponse>(ENDPOINTS.cola.ingresar, payload),

  getByCodigoAcceso: (codigo: string) =>
    apiClient.get<PacienteCola>(ENDPOINTS.cola.byCodigoAcceso(codigo)),

  actualizar: (codigo: string) =>
    apiClient.put<ActualizarColaResponse>(ENDPOINTS.cola.actualizar(codigo)),

  atender: (codigo: string) =>
    apiClient.put<{ mensaje: string; paciente: PacienteCola }>(
      ENDPOINTS.cola.atender(codigo),
    ),

  aumentarEspera: (urgenciaId: string, payload: AumentarEsperaPayload) =>
    apiClient.put(ENDPOINTS.cola.aumentarEspera(urgenciaId), payload),

  getByUrgencia: (urgenciaId: string) =>
    apiClient.get<UrgenciaColaResumen>(ENDPOINTS.cola.byUrgencia(urgenciaId)),

  registerPushToken: (codigoAcceso: string, pushToken: string) =>
    apiClient.put<{ ok: boolean }>(ENDPOINTS.cola.pushToken(codigoAcceso), { pushToken }),
};
