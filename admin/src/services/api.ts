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
const requestSistema = buildRequest({ 'x-role': 'admin_sistema' });

function jwtHeaders(): Record<string, string> {
  const token = authStore.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function adminId(): string {
  return authStore.getUser()?.id ?? 'admin';
}

export const api = {
  urgencias: {
    getAll: () => request<Urgencia[]>(ENDPOINTS.urgencias.list),
    getById: (id: string) => request<Urgencia>(ENDPOINTS.urgencias.byId(id)),

    // HU-18
    getPanel: (id: string) =>
      request<PanelComparativoData>(ENDPOINTS.urgencias.panel(id)),

    // HU-19
    actualizarEstado: (
      id: string,
      payload: { nuevoEstado: NivelColapso; vigenciaMinutos?: number },
    ) =>
      request<{
        mensaje: string;
        estadoActual: EstadoUrgencia;
        auditoria: AuditoriaEntrada;
        vigenciaHasta: string;
      }>(ENDPOINTS.urgencias.estado(id), {
        method: 'PATCH',
        body: JSON.stringify(payload),
        headers: { 'x-admin-id': adminId() },
      }),

    historialEstado: (id: string, limite = 20) =>
      request<{ urgenciaId: string; historial: AuditoriaEntrada[] }>(
        `${ENDPOINTS.urgencias.estadoHistorial(id)}?limite=${limite}`,
      ),

    // HU-21
    getPersonalActivos: (id: string) =>
      request<{ urgenciaId: string; totalActivos: number; personal: PersonalActivo[] }>(
        ENDPOINTS.urgencias.personalActivos(id),
      ),

    getPersonalHistorial: (
      id: string,
      params?: { personalId?: string; rol?: string },
    ) => {
      const qs = new URLSearchParams();
      if (params?.personalId) qs.set('personalId', params.personalId);
      if (params?.rol) qs.set('rol', params.rol);
      const query = qs.toString() ? `?${qs}` : '';
      return request<{ urgenciaId: string; periodoConsultado: string; turnos: TurnoHistorial[] }>(
        `${ENDPOINTS.urgencias.personalHistorial(id)}${query}`,
      );
    },
  },

  cola: {
    ingresar: (payload: { urgenciaId: string; triage: number }) =>
      request<{ mensaje: string; paciente: PacienteCola }>(ENDPOINTS.cola.ingresar, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getByUrgencia: (id: string) => request<UrgenciaColaResumen>(ENDPOINTS.cola.byUrgencia(id)),
    atender: (codigo: string) =>
      request<{ mensaje: string; paciente: PacienteCola }>(ENDPOINTS.cola.atender(codigo), {
        method: 'PUT',
      }),
    aumentarEspera: (urgenciaId: string, payload: { minutos?: number; motivo?: string }) =>
      request(ENDPOINTS.cola.aumentarEspera(urgenciaId), {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },

  // HU-21
  personal: {
    iniciarTurno: (payload: {
      urgenciaId: string;
      personalId: string;
      nombre: string;
      rol: 'medico' | 'enfermero' | 'tecnico';
    }) =>
      request<{
        mensaje: string;
        personalActivo: PersonalActivo;
        personalDisponibleTotal: number;
        estadoUrgencia: EstadoUrgencia;
      }>(ENDPOINTS.personal.iniciarTurno, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    finalizarTurno: (payload: { urgenciaId: string; personalId: string }) =>
      request<{
        mensaje: string;
        duracionTurnoMinutos: number;
        personalDisponibleTotal: number;
        estadoUrgencia: EstadoUrgencia;
      }>(ENDPOINTS.personal.finalizarTurno, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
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
      return requestSistema<{ filtros: object; datos: ReporteHistorico[] }>(
        `${ENDPOINTS.reportes.historico}?${qs}`,
      );
    },

    getExportUrl: (params: {
      urgenciaId?: string;
      fechaDesde: string;
      fechaHasta: string;
      franjaHoraria?: string;
      formato: 'csv' | 'pdf';
    }) => {
      const qs = new URLSearchParams({
        fechaDesde: params.fechaDesde,
        fechaHasta: params.fechaHasta,
        formato: params.formato,
        'x-role': 'admin_sistema',
      });
      if (params.urgenciaId) qs.set('urgenciaId', params.urgenciaId);
      if (params.franjaHoraria) qs.set('franjaHoraria', params.franjaHoraria);
      return `${API_BASE_URL}${ENDPOINTS.reportes.exportar}?${qs}`;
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
  },

  demo: {
    reset: () => request(ENDPOINTS.demo.reset, { method: 'POST' }),
  },
};

export { ApiError };
