import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { POLLING_INTERVALS, QUERY_KEYS } from '@/constants/api';
import { api } from '@/services/api';
import type { NivelColapso } from '@/types';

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

export function useColaPublica(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.colaPublica(urgenciaId ?? ''),
    queryFn: () => api.cola.getSalaPublica(urgenciaId!),
    enabled: Boolean(urgenciaId),
    refetchInterval: POLLING_INTERVALS.cola,
  });
}

// HU-18
export function usePanelUrgencia(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.panel(urgenciaId ?? ''),
    queryFn: () => api.urgencias.getPanel(urgenciaId!),
    enabled: Boolean(urgenciaId),
    refetchInterval: POLLING_INTERVALS.panel,
  });
}

// HU-19
export function useActualizarEstado() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nuevoEstado, vigenciaMinutos }: {
      id: string;
      nuevoEstado: NivelColapso;
      vigenciaMinutos?: number;
    }) => api.urgencias.actualizarEstado(id, { nuevoEstado, vigenciaMinutos }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias }),
  });
}

export function useHistorialEstado(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.estadoHistorial(urgenciaId ?? ''),
    queryFn: () => api.urgencias.historialEstado(urgenciaId!),
    enabled: Boolean(urgenciaId),
  });
}

// HU-21
export function usePersonalActivos(urgenciaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.personalActivos(urgenciaId ?? ''),
    queryFn: () => api.urgencias.getPersonalActivos(urgenciaId!),
    enabled: Boolean(urgenciaId),
    refetchInterval: POLLING_INTERVALS.personal,
  });
}

export function usePersonalHistorial(urgenciaId: string | null, params?: { personalId?: string; rol?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.personalHistorial(urgenciaId ?? ''),
    queryFn: () => api.urgencias.getPersonalHistorial(urgenciaId!, params),
    enabled: Boolean(urgenciaId),
  });
}

export function useIniciarTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.personal.iniciarTurno,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.personalActivos(vars.urgenciaId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
  });
}

export function useFinalizarTurno() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.personal.finalizarTurno,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.personalActivos(vars.urgenciaId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.personalHistorial(vars.urgenciaId) });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.urgencias });
    },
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

// HU-13
export function useEnviarMensajeMasivo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ urgenciaId, mensaje, tipo }: { urgenciaId: string; mensaje: string; tipo?: string }) =>
      api.cola.mensajeMasivo(urgenciaId, { mensaje, tipo }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.colaByUrgencia(vars.urgenciaId) });
    },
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
