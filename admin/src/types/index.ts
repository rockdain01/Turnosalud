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
