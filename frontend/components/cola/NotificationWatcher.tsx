import { useEffect, useRef, useState } from 'react';
import { useTrackingStore } from '@/store/trackingStore';
import { useNotificaciones } from '@/hooks/useNotificaciones';
import { usePacienteCola } from '@/hooks/useCola';
import { NotificationPopup } from './NotificationPopup';
import type { Notificacion } from '@/types/notificacion';

const POPUP_TYPES: Notificacion['tipo'][] = ['aumento_espera', 'atencion_proxima'];

function makeSyntheticNotif(tipo: Notificacion['tipo'], mensaje: string): Notificacion {
  return {
    _id: `synthetic_${Date.now()}`,
    codigoAcceso: '',
    tipo,
    mensaje,
    leida: false,
    fechaEnvio: new Date().toISOString(),
  };
}

export function NotificationWatcher() {
  const tracking             = useTrackingStore((s) => s.tracking);
  const addLocalNotification = useTrackingStore((s) => s.addLocalNotification);
  const { data: notificaciones } = useNotificaciones(tracking?.codigoAcceso ?? null);
  const { data: paciente }       = usePacienteCola(tracking?.codigoAcceso ?? null);

  const seenIds       = useRef<Set<string>>(new Set());
  const isFirstLoad   = useRef(true);
  const prevTiempo    = useRef<number | null>(null);
  const prevEstado    = useRef<string | null>(null);

  const [pending, setPending] = useState<Notificacion[]>([]);
  const [current, setCurrent] = useState<Notificacion | null>(null);

  // Reset cuando cambia el código de acceso
  useEffect(() => {
    seenIds.current   = new Set();
    isFirstLoad.current = true;
    prevTiempo.current  = null;
    prevEstado.current  = null;
    setPending([]);
    setCurrent(null);
  }, [tracking?.codigoAcceso]);

  // Vigila notificaciones reales de DB
  useEffect(() => {
    if (!notificaciones) return;

    if (isFirstLoad.current) {
      notificaciones.forEach((n) => seenIds.current.add(n._id));
      isFirstLoad.current = false;
      return;
    }

    const unseen = notificaciones.filter(
      (n) => POPUP_TYPES.includes(n.tipo) && !seenIds.current.has(n._id),
    );
    if (unseen.length === 0) return;

    unseen.forEach((n) => seenIds.current.add(n._id));
    enqueue(unseen);
  }, [notificaciones]);

  // Vigila transición de estado → 'proximo'
  useEffect(() => {
    if (!paciente) return;

    const prev = prevEstado.current;
    const curr = paciente.estado;

    if (prev !== 'proximo' && curr === 'proximo') {
      const notif = makeSyntheticNotif(
        'atencion_proxima',
        `Tu atención está próxima. Tiempo estimado: ${paciente.tiempoEstimado} min. Dirígete a la sala de espera.`,
      );
      seenIds.current.add(notif._id);
      addLocalNotification(notif);
      enqueue([notif]);
    }

    prevEstado.current = curr;
  }, [paciente?.estado]);

  // Vigila cambio en tiempoEstimado — genera notif sintética cuando sube
  useEffect(() => {
    if (!paciente) return;

    const tiempo = paciente.tiempoEstimado;

    if (prevTiempo.current !== null && tiempo > prevTiempo.current) {
      const diff = tiempo - prevTiempo.current;
      const notif = makeSyntheticNotif(
        'aumento_espera',
        `Tu tiempo de espera aumentó ${diff} minutos. Nuevo estimado: ${tiempo} min.`,
      );
      // Solo encolar si no hay ya una notificación DB real reciente para el mismo evento
      const tieneRealReciente = notificaciones?.some(
        (n) =>
          n.tipo === 'aumento_espera' &&
          !seenIds.current.has(n._id),
      );
      if (!tieneRealReciente) {
        seenIds.current.add(notif._id);
        addLocalNotification(notif);
        enqueue([notif]);
      }
    }

    prevTiempo.current = tiempo;
  }, [paciente?.tiempoEstimado]);

  function enqueue(items: Notificacion[]) {
    setPending((prev) => {
      const existingIds = new Set(prev.map((n) => n._id));
      return [...prev, ...items.filter((n) => !existingIds.has(n._id))];
    });
  }

  // Muestra pending uno a uno
  useEffect(() => {
    if (current || pending.length === 0) return;
    const [next, ...rest] = pending;
    setCurrent(next);
    setPending(rest);
  }, [pending, current]);

  return <NotificationPopup notificacion={current} onDismiss={() => setCurrent(null)} />;
}
