import type { EstadoUrgencia, Urgencia } from './urgencia';

export type EstadoPaciente = 'en_espera' | 'proximo' | 'atendido' | 'cancelado';

export interface PacienteCola {
  _id: string;
  urgenciaId: string | Urgencia;
  codigoAcceso: string;
  triage: 1 | 2 | 3 | 4 | 5;
  horaIngreso: string;
  tiempoEstimado: number;
  estado: EstadoPaciente;
  ultimaActualizacion: string;
  posicionEnCola: number | null;
  totalEnCola: number | null;
}

export interface IngresarColaPayload {
  urgenciaId: string;
  triage: number;
}

export interface IngresarColaResponse {
  mensaje: string;
  paciente: PacienteCola;
  estadoUrgencia: EstadoUrgencia;
  notificacion: import('./notificacion').Notificacion | null;
}

export interface ActualizarColaResponse {
  mensaje: string;
  tiempoAnterior: number;
  tiempoNuevo: number;
  estado: EstadoPaciente;
  estadoUrgencia: EstadoUrgencia;
  paciente: PacienteCola;
  notificacion: import('./notificacion').Notificacion | null;
}

export interface AumentarEsperaPayload {
  minutos?: number;
  motivo?: string;
}
