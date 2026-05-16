import { ReactNode } from 'react';
import { colors } from '@/constants/theme';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  accent?: string;
  sub?: string;
}

export function MetricCard({ label, value, icon, accent = colors.primary, sub }: MetricCardProps) {
  return (
    <div style={{
      background: colors.surface, borderRadius: 16, padding: '20px 24px',
      border: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center',
      gap: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12, background: `${accent}15`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: colors.textDisabled, marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}
