import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, POLLING_INTERVALS } from '@/constants/api';
import { urgenciasService } from '@/services/urgencias';

export function useUrgencias() {
  return useQuery({
    queryKey: QUERY_KEYS.urgencias,
    queryFn: urgenciasService.getAll,
    refetchInterval: POLLING_INTERVALS.urgencias,
    staleTime: 10_000,
  });
}

export function useUrgencia(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.urgencia(id),
    queryFn: () => urgenciasService.getById(id),
    enabled: Boolean(id),
    refetchInterval: POLLING_INTERVALS.urgencias,
    staleTime: 10_000,
  });
}
