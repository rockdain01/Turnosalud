export type NivelColapso = 'disponible' | 'saturada' | 'colapsada' | 'sin_informacion';
export type EstadoPaciente = 'en_espera' | 'proximo' | 'atendido' | 'cancelado';

export interface EstadoUrgencia {
  nivelColapso: NivelColapso;
  pacientesEnEspera: number;
  personalDisponible: number;
  tiempoEstimado: number;
  ultimaActualizacion: string;
}

export interface Urgencia {
  _id: string;
  nombre: string;
  direccion: string;
  comuna: string;
  ubicacion: { lat: number; lng: number };
  capacidadBase: number;
  estadoActual: EstadoUrgencia;
}

export interface PacienteCola {
  _id: string;
  urgenciaId: string | Urgencia;
  codigoAcceso: string;
  triage: number;
  horaIngreso: string;
  tiempoEstimado: number;
  estado: EstadoPaciente;
  ultimaActualizacion: string;
}

export interface UrgenciaColaResumen {
  urgencia: { id: string; nombre: string; comuna: string; estadoActual: EstadoUrgencia };
  resumen: { totalPacientesHistorico: number; pacientesActivos: number; pacientesAtendidos: number };
  pacientesActivos: PacienteCola[];
  pacientesAtendidos: PacienteCola[];
  pacientes: PacienteCola[];
}

// HU-15
export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: 'paciente' | 'personal_medico' | 'jefe_turno' | 'admin_hospital';
  activo: boolean;
  urgenciaAsignada?: { _id: string; nombre: string; comuna: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  usuario: { id: string; nombre: string; email: string; rol: string; urgenciaAsignada: string | null };
}

export interface CrearUsuarioPayload {
  nombre: string;
  email: string;
  password: string;
  rol: string;
  urgenciaAsignada?: string | null;
}

// HU-18
export interface PanelComparativoData {
  urgencia: { id: string; nombre: string; estadoActual: EstadoUrgencia };
  metricas: { pacientesEnEspera: number; tiempoPromedioEspera: number; nivelOcupacion: number };
  promedioRed: { pacientesEnEspera: number; tiempoPromedioEspera: number; nivelOcupacion: number };
  totalUrgenciasRed: number;
  ultimaActualizacion: string;
}

// HU-19
export interface AuditoriaEntrada {
  timestamp: string;
  adminId: string;
  estadoAnterior: NivelColapso;
  estadoNuevo: NivelColapso;
  vigenciaMinutos: number;
}

// HU-20
export interface ReporteHistorico {
  periodo: string;
  urgenciaId: string;
  urgencia: string;
  pacientesAtendidos: number;
  tiempoPromedioEspera: number;
  promedioDiario: number;
  nivelOcupacion: number;
}

// HU-21
export interface PersonalActivo {
  personalId: string;
  nombre: string;
  rol: 'medico' | 'enfermero' | 'tecnico';
  horaInicioTurno: string;
}

export interface TurnoHistorial {
  personalId: string;
  nombre: string;
  rol: string;
  horaInicio: string;
  horaFin: string | null;
  duracionMinutos: number | null;
}
