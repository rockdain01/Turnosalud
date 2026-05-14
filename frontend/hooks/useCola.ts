import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS, POLLING_INTERVALS } from '@/constants/api';
import { colaService } from '@/services/cola';
import { useTrackingStore } from '@/store/trackingStore';
import type { IngresarColaPayload } from '@/types/cola';
import type { Urgencia } from '@/types/urgencia';

export function usePacienteCola(codigo: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.cola(codigo ?? ''),
    queryFn: () => colaService.getByCodigoAcceso(codigo!),
    enabled: Boolean(codigo),
    refetchInterval: POLLING_INTERVALS.cola,
    staleTime: 5_000,
  });
}

export function useColaByUrgencia(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.colaByUrgencia(urgenciaId ?? ''),
    queryFn: () => colaService.getByUrgencia(urgenciaId!),
    enabled: Boolean(urgenciaId),
    refetchInterval: POLLING_INTERVALS.cola,
  });
}

export function useIngresarCola() {
  const setTracking = useTrackingStore((s) => s.setTracking);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IngresarColaPayload & { urgencia: Pick<Urgencia, '_id' | 'nombre' | 'comuna' | 'direccion'> }) => {
      const { urgencia, ...rest } = payload;
      return colaService.ingresar(rest).then((res) => ({ ...res, urgencia }));
    },
    onSuccess: async (data) => {
      await setTracking({
        codigoAcceso: data.paciente.codigoAcceso,
        urgencia: data.urgencia,
        triage: data.paciente.triage,
        horaIngreso: data.paciente.horaIngreso,
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}

export function useActualizarCola() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (codigo: string) => colaService.actualizar(codigo),
    onSuccess: (_, codigo) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cola(codigo) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}

export function useAtenderPaciente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (codigo: string) => colaService.atender(codigo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}

export function useAumentarEspera() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ urgenciaId, minutos, motivo }: { urgenciaId: string; minutos?: number; motivo?: string }) =>
      colaService.aumentarEspera(urgenciaId, { minutos, motivo }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}
