import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { POLLING_INTERVALS, QUERY_KEYS } from '@/constants/api';
import { api } from '@/services/api';

export function useUrgencias() {
  return useQuery({
    queryKey: QUERY_KEYS.urgencias,
    queryFn: api.urgencias.getAll,
    refetchInterval: POLLING_INTERVALS.urgencias,
    staleTime: 5_000,
  });
}

export function useUrgencia(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.urgencia(id),
    queryFn: () => api.urgencias.getById(id),
    enabled: Boolean(id),
    refetchInterval: POLLING_INTERVALS.urgencias,
  });
}

export function useColaByUrgencia(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.colaByUrgencia(urgenciaId ?? ''),
    queryFn: () => api.cola.getByUrgencia(urgenciaId!),
    enabled: Boolean(urgenciaId),
    refetchInterval: POLLING_INTERVALS.cola,
  });
}

export function useIngresarPaciente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ urgenciaId, triage }: { urgenciaId: string; triage: number }) =>
      api.cola.ingresar({ urgenciaId, triage }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias }),
  });
}

export function useAtenderPaciente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (codigo: string) => api.cola.atender(codigo),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias }),
  });
}

export function useAumentarEspera() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ urgenciaId, minutos, motivo }: { urgenciaId: string; minutos?: number; motivo?: string }) =>
      api.cola.aumentarEspera(urgenciaId, { minutos, motivo }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias }),
  });
}

export function useDemoReset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.demo.reset,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}
