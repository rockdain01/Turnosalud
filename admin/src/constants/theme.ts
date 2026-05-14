export const colors = {
  primary: '#E53935',
  primaryDark: '#B71C1C',
  primaryLight: '#FFCDD2',
  white: '#FFFFFF',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  border: '#E8ECEF',
  textPrimary: '#0D0D0D',
  textSecondary: '#6B7280',
  textDisabled: '#B0B7C3',
  saturation: {
    disponible: '#22C55E',
    saturada: '#F97316',
    colapsada: '#EF4444',
    sin_informacion: '#6B7280',
  },
  estado: {
    en_espera: '#F97316',
    proximo: '#E53935',
    atendido: '#22C55E',
    cancelado: '#6B7280',
  },
} as const;

export const SATURATION_LABELS: Record<string, string> = {
  disponible: 'Disponible',
  saturada: 'Saturada',
  colapsada: 'Colapsada',
  sin_informacion: 'Sin información',
};

export const ESTADO_LABELS: Record<string, string> = {
  en_espera: 'En espera',
  proximo: 'Próximo',
  atendido: 'Atendido',
  cancelado: 'Cancelado',
};
