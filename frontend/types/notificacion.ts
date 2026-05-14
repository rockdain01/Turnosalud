export type TipoNotificacion = 'atencion_proxima' | 'aumento_espera' | 'info';

export interface Notificacion {
  _id: string;
  codigoAcceso: string;
  tipo: TipoNotificacion;
  mensaje: string;
  leida: boolean;
  fechaEnvio: string;
}
