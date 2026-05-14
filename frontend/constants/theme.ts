import { Platform } from 'react-native';

export const Colors = {
  primary: '#E53935',
  primaryDark: '#B71C1C',
  primaryLight: '#FFCDD2',
  white: '#FFFFFF',
  black: '#0D0D0D',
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

  triage: {
    1: '#7C3AED',
    2: '#E53935',
    3: '#F97316',
    4: '#22C55E',
    5: '#3B82F6',
  },

  light: {
    text: '#0D0D0D',
    background: '#FFFFFF',
    tint: '#E53935',
    icon: '#6B7280',
    tabIconDefault: '#B0B7C3',
    tabIconSelected: '#E53935',
  },

  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#E53935',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#E53935',
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  captionBold: { fontSize: 12, fontWeight: '600' as const, lineHeight: 18 },
  large: { fontSize: 36, fontWeight: '700' as const, lineHeight: 44 },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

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

export const TRIAGE_LABELS: Record<number, string> = {
  1: 'Crítico',
  2: 'Muy urgente',
  3: 'Urgente',
  4: 'Menos urgente',
  5: 'No urgente',
};
