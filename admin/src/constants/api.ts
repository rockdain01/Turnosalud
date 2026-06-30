export const API_BASE_URL = 'https://turnosalud.onrender.com';

export const ENDPOINTS = {
  urgencias: {
    list: '/urgencias',
    byId: (id: string) => `/urgencias/${id}`,
    panel: (id: string) => `/urgencias/${id}/panel`,
    estado: (id: string) => `/urgencias/${id}/estado`,
    estadoHistorial: (id: string) => `/urgencias/${id}/estado/historial`,
  },
  cola: {
    ingresar: '/cola/ingresar',
    byCodigoAcceso: (codigo: string) => `/cola/${codigo}`,
    actualizar: (codigo: string) => `/cola/${codigo}/actualizar`,
    atender: (codigo: string) => `/cola/${codigo}/atender`,
    aumentarEspera: (urgenciaId: string) => `/cola/${urgenciaId}/aumentar-espera`,
    byUrgencia: (urgenciaId: string) => `/cola/urgencia/${urgenciaId}`,
    salaPublica: (urgenciaId: string) => `/cola/sala-publica/${urgenciaId}`,
    mensajeMasivo: (urgenciaId: string) => `/cola/urgencia/${urgenciaId}/mensaje-masivo`,
  },
  personal: {
    iniciarTurno: '/personal/turno/iniciar',
    finalizarTurno: '/personal/turno/finalizar',
    activos: (urgenciaId: string) => `/personal/turno/activos/${urgenciaId}`,
    historial: '/personal/turno/historial',
  },
  reportes: {
    historico: '/reportes/historico',
    exportar: '/reportes/historico',
  },
  usuarios: {
    login: '/usuarios/login',
    list: '/usuarios',
    byId: (id: string) => `/usuarios/${id}`,
    borrarPermanente: (id: string) => `/usuarios/${id}/permanente`,
    auditoria: '/usuarios/auditoria/logs',
    me: '/usuarios/me',
    cambiarPassword: '/usuarios/me/password',
  },
  privacidad: '/privacidad',
  demo: { reset: '/demo/reset' },
} as const;

export const POLLING_INTERVALS = {
  urgencias: 15_000,
  cola: 10_000,
  panel: 15_000,
  personal: 20_000,
} as const;

export const QUERY_KEYS = {
  urgencias: ['urgencias'] as const,
  urgencia: (id: string) => ['urgencias', id] as const,
  colaByUrgencia: (id: string) => ['cola', 'urgencia', id] as const,
  colaPublica: (id: string) => ['cola', 'publica', id] as const,
  panel: (id: string) => ['panel', id] as const,
  estadoHistorial: (id: string) => ['estado-historial', id] as const,
  personalActivos: (id: string) => ['personal-activos', id] as const,
  personalHistorial: (id: string) => ['personal-historial', id] as const,
  reportes: (params: string) => ['reportes', params] as const,
  usuarios: ['usuarios'] as const,
  usuario: (id: string) => ['usuarios', id] as const,
  perfil: ['usuarios', 'me'] as const,
} as const;
