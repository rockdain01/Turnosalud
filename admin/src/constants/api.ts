export const API_BASE_URL = 'https://turnosalud.onrender.com';

export const ENDPOINTS = {
  urgencias: { list: '/urgencias', byId: (id: string) => `/urgencias/${id}` },
  cola: {
    ingresar: '/cola/ingresar',
    byCodigoAcceso: (codigo: string) => `/cola/${codigo}`,
    actualizar: (codigo: string) => `/cola/${codigo}/actualizar`,
    atender: (codigo: string) => `/cola/${codigo}/atender`,
    aumentarEspera: (urgenciaId: string) => `/cola/${urgenciaId}/aumentar-espera`,
    byUrgencia: (urgenciaId: string) => `/cola/urgencia/${urgenciaId}`,
  },
  demo: { reset: '/demo/reset' },
} as const;

export const POLLING_INTERVALS = {
  urgencias: 15_000,
  cola: 10_000,
} as const;

export const QUERY_KEYS = {
  urgencias: ['urgencias'] as const,
  urgencia: (id: string) => ['urgencias', id] as const,
  colaByUrgencia: (id: string) => ['cola', 'urgencia', id] as const,
} as const;
