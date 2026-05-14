import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { SaturationBadge } from './SaturationBadge';
import type { Urgencia } from '@/types/urgencia';

interface UrgenciaCardProps {
  urgencia: Urgencia;
  onPress?: (urgencia: Urgencia) => void;
  selected?: boolean;
}

export function UrgenciaCard({ urgencia, onPress, selected }: UrgenciaCardProps) {
  const { estadoActual } = urgencia;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
      onPress={() => onPress?.(urgencia)}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.nombre} numberOfLines={1}>{urgencia.nombre}</Text>
          <Text style={styles.comuna}>{urgencia.comuna}</Text>
        </View>
        <SaturationBadge nivel={estadoActual.nivelColapso} size="sm" />
      </View>

      <View style={styles.stats}>
        <Stat label="Espera" value={`${estadoActual.tiempoEstimado} min`} />
        <StatDivider />
        <Stat label="En cola" value={String(estadoActual.pacientesEnEspera)} />
        <StatDivider />
        <Stat label="Personal" value={String(estadoActual.personalDisponible)} />
      </View>
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function StatDivider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardSelected: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  cardPressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  nombre: {
    ...Typography.bodyBold,
    color: Colors.textPrimary,
  },
  comuna: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...Typography.bodyBold,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
});
