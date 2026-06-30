import { API_BASE_URL, ENDPOINTS } from '@/constants/api';
import { authStore } from '@/store/auth';
import type {
  AuditoriaEntrada,
  CrearUsuarioPayload,
  EstadoUrgencia,
  LoginResponse,
  NivelColapso,
  PacienteCola,
  PanelComparativoData,
  PersonalActivo,
  ReporteHistorico,
  TurnoHistorial,
  Urgencia,
  UrgenciaColaResumen,
  Usuario,
} from '@/types';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildRequest(extraHeaders: Record<string, string> = {}) {
  return async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        'x-role': 'admin_hospital',
        ...extraHeaders,
        ...options?.headers,
      },
      ...options,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw new ApiError(res.status, (body as { error?: string }).error ?? res.statusText);
    }

    return res.json() as Promise<T>;
  };
}

const request = buildRequest();

function jwtHeaders(): Record<string, string> {
  const token = authStore.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  urgencias: {
    getAll: () => request<Urgencia[]>(ENDPOINTS.urgencias.list),
    getById: (id: string) => request<Urgencia>(ENDPOINTS.urgencias.byId(id)),

    // HU-18
    getPanel: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.urgencias.panel(id)) as Promise<PanelComparativoData>,

    // HU-19
    actualizarEstado: (
      id: string,
      payload: { nuevoEstado: NivelColapso; vigenciaMinutos?: number },
    ) =>
      buildRequest(jwtHeaders())(ENDPOINTS.urgencias.estado(id), {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }) as Promise<{
        mensaje: string;
        estadoActual: EstadoUrgencia;
        auditoria: AuditoriaEntrada;
        vigenciaHasta: string;
      }>,

    historialEstado: (id: string, limite = 20) =>
      buildRequest(jwtHeaders())(
        `${ENDPOINTS.urgencias.estadoHistorial(id)}?limite=${limite}`,
      ) as Promise<{ urgenciaId: string; historial: AuditoriaEntrada[] }>,

    // HU-21
    getPersonalActivos: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.personal.activos(id)) as Promise<{
        urgenciaId: string;
        totalActivos: number;
        personal: PersonalActivo[];
      }>,

    getPersonalHistorial: (
      id: string,
      params?: { personalId?: string; rol?: string },
    ) => {
      const qs = new URLSearchParams({ urgenciaId: id });
      if (params?.personalId) qs.set('personalId', params.personalId);
      if (params?.rol) qs.set('rol', params.rol);
      return buildRequest(jwtHeaders())(
        `${ENDPOINTS.personal.historial}?${qs}`,
      ) as Promise<{ urgenciaId: string; periodoConsultado: string; turnos: TurnoHistorial[] }>;
    },
  },

  cola: {
    ingresar: (payload: { urgenciaId: string; triage: number }) =>
      request<{ mensaje: string; paciente: PacienteCola }>(ENDPOINTS.cola.ingresar, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getByUrgencia: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.cola.byUrgencia(id)) as Promise<UrgenciaColaResumen>,
    getSalaPublica: (id: string) =>
      request<{
        urgencia: { id: string; nombre: string; comuna: string; tiempoEstimado: number };
        pacientesActivos: { _id: string; codigoAcceso: string; triage: number; tiempoEstimado: number; estado: string }[];
      }>(ENDPOINTS.cola.salaPublica(id)),
    atender: (codigo: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.cola.atender(codigo), {
        method: 'PUT',
      }) as Promise<{ mensaje: string; paciente: PacienteCola }>,
    aumentarEspera: (urgenciaId: string, payload: { minutos?: number; motivo?: string }) =>
      buildRequest(jwtHeaders())(ENDPOINTS.cola.aumentarEspera(urgenciaId), {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),

    // HU-13
    mensajeMasivo: (urgenciaId: string, payload: { mensaje: string; tipo?: string }) =>
      buildRequest(jwtHeaders())(ENDPOINTS.cola.mensajeMasivo(urgenciaId), {
        method: 'POST',
        body: JSON.stringify(payload),
      }) as Promise<{ mensaje: string; urgencia: string; pacientesNotificados: number; contenido: string }>,
  },

  // HU-21
  personal: {
    iniciarTurno: (payload: {
      urgenciaId: string;
      personalId: string;
      nombre: string;
      rol: 'medico' | 'enfermero' | 'tecnico' | 'jefe_turno' | 'admin_hospital';
    }) =>
      buildRequest(jwtHeaders())(ENDPOINTS.personal.iniciarTurno, {
        method: 'POST',
        body: JSON.stringify(payload),
      }) as Promise<{
        mensaje: string;
        personalActivo: PersonalActivo;
        personalDisponibleTotal: number;
        estadoUrgencia: EstadoUrgencia;
      }>,

    finalizarTurno: (payload: { urgenciaId: string; personalId: string }) =>
      buildRequest(jwtHeaders())(ENDPOINTS.personal.finalizarTurno, {
        method: 'POST',
        body: JSON.stringify(payload),
      }) as Promise<{
        mensaje: string;
        duracionTurnoMinutos: number;
        personalDisponibleTotal: number;
        estadoUrgencia: EstadoUrgencia;
      }>,
  },

  // HU-20
  reportes: {
    getHistorico: (params: {
      urgenciaId?: string;
      fechaDesde: string;
      fechaHasta: string;
      franjaHoraria?: string;
      agruparPor?: string;
    }) => {
      const qs = new URLSearchParams({
        fechaDesde: params.fechaDesde,
        fechaHasta: params.fechaHasta,
      });
      if (params.urgenciaId) qs.set('urgenciaId', params.urgenciaId);
      if (params.franjaHoraria) qs.set('franjaHoraria', params.franjaHoraria);
      if (params.agruparPor) qs.set('agruparPor', params.agruparPor);
      return buildRequest(jwtHeaders())(
        `${ENDPOINTS.reportes.historico}?${qs}`,
      ) as Promise<{ filtros: object; datos: ReporteHistorico[] }>;
    },

    getExport: async (params: {
      urgenciaId?: string;
      fechaDesde: string;
      fechaHasta: string;
      franjaHoraria?: string;
      formato: 'csv' | 'pdf';
    }): Promise<Blob> => {
      const qs = new URLSearchParams({
        fechaDesde: params.fechaDesde,
        fechaHasta: params.fechaHasta,
        formato: params.formato,
      });
      if (params.urgenciaId) qs.set('urgenciaId', params.urgenciaId);
      if (params.franjaHoraria) qs.set('franjaHoraria', params.franjaHoraria);
      const token = authStore.getToken();
      const res = await fetch(`${API_BASE_URL}${ENDPOINTS.reportes.exportar}?${qs}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        throw new ApiError(res.status, (body as { error?: string }).error ?? res.statusText);
      }
      return res.blob();
    },
  },

  // HU-15
  usuarios: {
    login: (email: string, password: string) =>
      buildRequest()(ENDPOINTS.usuarios.login, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }) as Promise<LoginResponse>,

    getAll: () =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.list) as Promise<Usuario[]>,

    getById: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.byId(id)) as Promise<Usuario>,

    crear: (payload: CrearUsuarioPayload) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.list, {
        method: 'POST',
        body: JSON.stringify(payload),
      }) as Promise<{ mensaje: string; usuario: Usuario }>,

    editar: (id: string, payload: Partial<CrearUsuarioPayload & { activo: boolean }>) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.byId(id), {
        method: 'PUT',
        body: JSON.stringify(payload),
      }) as Promise<{ mensaje: string; usuario: Usuario }>,

    desactivar: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.byId(id), {
        method: 'DELETE',
      }) as Promise<{ mensaje: string; usuario: Usuario }>,

    borrarPermanente: (id: string) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.borrarPermanente(id), {
        method: 'DELETE',
      }) as Promise<{ mensaje: string }>,

    getMe: () =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.me) as Promise<Usuario>,

    cambiarPassword: (payload: { passwordActual: string; passwordNueva: string }) =>
      buildRequest(jwtHeaders())(ENDPOINTS.usuarios.cambiarPassword, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }) as Promise<{ mensaje: string }>,
  },

  demo: {
    reset: () => request<{
      mensaje: string;
      urgenciasCreadas: number;
      pacientesActivos: number;
      pacientesHistorico: number;
      usuariosDemo: number;
    }>(ENDPOINTS.demo.reset, { method: 'POST' }),
  },
};

export { ApiError };
