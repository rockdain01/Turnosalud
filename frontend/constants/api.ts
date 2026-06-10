export const API_BASE_URL = 'https://turnosalud.onrender.com';

export const ENDPOINTS = {
  urgencias: {
    list: '/urgencias',
    byId: (id: string) => `/urgencias/${id}`,
    rutaSolicitada: (id: string) => `/urgencias/${id}/ruta-solicitada`,
  },
  cola: {
    ingresar: '/cola/ingresar',
    byCodigoAcceso: (codigo: string) => `/cola/${codigo}`,
    actualizar: (codigo: string) => `/cola/${codigo}/actualizar`,
    atender: (codigo: string) => `/cola/${codigo}/atender`,
    aumentarEspera: (urgenciaId: string) => `/cola/${urgenciaId}/aumentar-espera`,
    byUrgencia: (urgenciaId: string) => `/cola/urgencia/${urgenciaId}`,
    pushToken: (codigoAcceso: string) => `/cola/${codigoAcceso}/push-token`,
  },
  notificaciones: {
    byCodigo: (codigo: string) => `/notificaciones/${codigo}`,
  },
  privacidad: '/privacidad',
  demo: {
    reset: '/demo/reset',
  },
} as const;

export const POLLING_INTERVALS = {
  urgencias: 30_000,
  cola: 15_000,
  notificaciones: 20_000,
} as const;

export const QUERY_KEYS = {
  urgencias: ['urgencias'] as const,
  urgencia: (id: string) => ['urgencias', id] as const,
  cola: (codigo: string) => ['cola', codigo] as const,
  colaByUrgencia: (urgenciaId: string) => ['cola', 'urgencia', urgenciaId] as const,
  notificaciones: (codigo: string) => ['notificaciones', codigo] as const,
} as const;
