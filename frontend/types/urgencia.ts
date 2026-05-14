export type NivelColapso = 'disponible' | 'saturada' | 'colapsada' | 'sin_informacion';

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
  ubicacion: {
    lat: number;
    lng: number;
  };
  capacidadBase: number;
  estadoActual: EstadoUrgencia;
}

export interface UrgenciaColaResumen {
  urgencia: {
    id: string;
    nombre: string;
    comuna: string;
    estadoActual: EstadoUrgencia;
  };
  resumen: {
    totalPacientesHistorico: number;
    pacientesActivos: number;
    pacientesAtendidos: number;
  };
  pacientesActivos: import('./cola').PacienteCola[];
  pacientesAtendidos: import('./cola').PacienteCola[];
  pacientes: import('./cola').PacienteCola[];
}
