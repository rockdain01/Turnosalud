import { API_BASE_URL, ENDPOINTS } from '@/constants/api';
import type { PacienteCola, Urgencia, UrgenciaColaResumen } from '@/types';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      'x-role': 'admin_hospital',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));

    throw new ApiError(
      res.status,
      (body as { error?: string }).error ?? res.statusText
    );
  }

  return res.json() as Promise<T>;
}

export const api = {
  urgencias: {
    getAll: () => request<Urgencia[]>(ENDPOINTS.urgencias.list),
    getById: (id: string) => request<Urgencia>(ENDPOINTS.urgencias.byId(id)),
  },
  cola: {
    ingresar: (payload: { urgenciaId: string; triage: number }) =>
      request<{ mensaje: string; paciente: PacienteCola }>(ENDPOINTS.cola.ingresar, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getByUrgencia: (id: string) => request<UrgenciaColaResumen>(ENDPOINTS.cola.byUrgencia(id)),
    atender: (codigo: string) =>
      request<{ mensaje: string; paciente: PacienteCola }>(ENDPOINTS.cola.atender(codigo), { method: 'PUT' }),
    aumentarEspera: (urgenciaId: string, payload: { minutos?: number; motivo?: string }) =>
      request(ENDPOINTS.cola.aumentarEspera(urgenciaId), { method: 'PUT', body: JSON.stringify(payload) }),
  },
  demo: {
    reset: () => request(ENDPOINTS.demo.reset, { method: 'POST' }),
  },
};
