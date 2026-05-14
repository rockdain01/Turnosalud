import { colors, SATURATION_LABELS } from '@/constants/theme';
import type { NivelColapso } from '@/types';

export function SaturationBadge({ nivel }: { nivel: NivelColapso }) {
  const color = colors.saturation[nivel] ?? colors.saturation.sin_informacion;
  const label = SATURATION_LABELS[nivel] ?? nivel;

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 10px', borderRadius: 999,
      background: `${color}20`, border: `1px solid ${color}`,
      fontSize: 12, fontWeight: 600, color,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: color, display: 'inline-block' }} />
      {label}
    </span>
  );
}
