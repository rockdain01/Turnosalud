import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { SATURATION_LABELS } from '@/constants/theme';
import type { NivelColapso } from '@/types/urgencia';

interface SaturationBadgeProps {
  nivel: NivelColapso;
  size?: 'sm' | 'md';
}

export function SaturationBadge({ nivel, size = 'md' }: SaturationBadgeProps) {
  const color = Colors.saturation[nivel] ?? Colors.saturation.sin_informacion;
  const label = SATURATION_LABELS[nivel] ?? 'Desconocido';
  const isSmall = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: `${color}20`, borderColor: color }, isSmall && styles.badgeSm]}>
      <View style={[styles.dot, { backgroundColor: color }, isSmall && styles.dotSm]} />
      <Text style={[styles.label, { color }, isSmall && styles.labelSm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotSm: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  label: {
    ...Typography.captionBold,
  },
  labelSm: {
    fontSize: 10,
    fontWeight: '600',
  },
});
