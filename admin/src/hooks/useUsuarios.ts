import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/api';
import { api } from '@/services/api';
import { authStore } from '@/store/auth';
import type { CrearUsuarioPayload } from '@/types';

export function useUsuarios() {
  return useQuery({
    queryKey: QUERY_KEYS.usuarios,
    queryFn: api.usuarios.getAll,
    enabled: authStore.isAuthenticated(),
    retry: false,
  });
}

export function useCrearUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CrearUsuarioPayload) => api.usuarios.crear(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.usuarios }),
  });
}

export function useEditarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CrearUsuarioPayload & { activo: boolean }> }) =>
      api.usuarios.editar(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.usuarios }),
  });
}

export function useDesactivarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.usuarios.desactivar(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.usuarios }),
  });
}

export function useBorrarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.usuarios.borrarPermanente(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.usuarios }),
  });
}

export function usePerfil() {
  return useQuery({
    queryKey: QUERY_KEYS.perfil,
    queryFn: api.usuarios.getMe,
    enabled: authStore.isAuthenticated(),
    retry: false,
  });
}

export function useCambiarPassword() {
  return useMutation({
    mutationFn: (payload: { passwordActual: string; passwordNueva: string }) =>
      api.usuarios.cambiarPassword(payload),
  });
}
