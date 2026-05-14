import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, POLLING_INTERVALS } from '@/constants/api';
import { notificacionesService } from '@/services/notificaciones';

export function useNotificaciones(codigo: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.notificaciones(codigo ?? ''),
    queryFn: () => notificacionesService.getByCodigo(codigo!),
    enabled: Boolean(codigo),
    refetchInterval: POLLING_INTERVALS.notificaciones,
  });
}
