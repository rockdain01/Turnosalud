import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useUrgencia } from '@/hooks/useUrgencias';
import { SaturationBadge } from '@/components/urgencias/SaturationBadge';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { useTrackingStore } from '@/store/trackingStore';

export default function UrgenciaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const tracking = useTrackingStore((s) => s.tracking);

  const { data: urgencia, isLoading } = useUrgencia(id);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={{ padding: Spacing.md, gap: Spacing.sm }}>
          <SkeletonCard height={80} />
          <SkeletonCard height={140} />
        </View>
      </View>
    );
  }

  if (!urgencia) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Urgencia no encontrada</Text>
      </View>
    );
  }

  const { estadoActual } = urgencia;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.infoCard}>
        <View style={styles.infoHeader}>
          <Text style={styles.nombre}>{urgencia.nombre}</Text>
          <SaturationBadge nivel={estadoActual.nivelColapso} />
        </View>
        <Text style={styles.direccion}>{urgencia.direccion}</Text>
        <Text style={styles.comuna}>{urgencia.comuna}</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard emoji="⏱️" label="Espera estimada" value={`${estadoActual.tiempoEstimado} min`} highlight={estadoActual.tiempoEstimado > 45} />
        <StatCard emoji="👥" label="En cola" value={String(estadoActual.pacientesEnEspera)} highlight={false} />
        <StatCard emoji="👨‍⚕️" label="Personal" value={String(estadoActual.personalDisponible)} highlight={false} />
        <StatCard emoji="🏥" label="Capacidad" value={String(urgencia.capacidadBase)} highlight={false} />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoBoxText}>
          Para ingresar a la cola, acércate al mesón de admisión. El personal asignará tu triage y te entregará un código de acceso.
        </Text>
      </View>

      {tracking?.codigoAcceso && (
        <Pressable style={styles.trackingBtn} onPress={() => router.push('/(tabs)/explore')}>
          <Text style={styles.trackingBtnText}>Ver mi turno activo →</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

function StatCard({ emoji, label, value, highlight }: { emoji: string; label: string; value: string; highlight: boolean }) {
  return (
    <View style={[styles.statCard, highlight && styles.statCardHighlight]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, highlight && { color: Colors.primary }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  centered: { justifyContent: 'center', alignItems: 'center' },
  errorText: { ...Typography.body, color: Colors.textSecondary },
  infoCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm,
  },
  infoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm, flexWrap: 'wrap' },
  nombre: { ...Typography.h2, color: Colors.textPrimary, flex: 1 },
  direccion: { ...Typography.body, color: Colors.textSecondary },
  comuna: { ...Typography.captionBold, color: Colors.textSecondary },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border, gap: 4,
  },
  statCardHighlight: { borderColor: `${Colors.primary}40`, backgroundColor: `${Colors.primary}06` },
  statEmoji: { fontSize: 22 },
  statValue: { ...Typography.h2, color: Colors.textPrimary },
  statLabel: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },
  infoBox: {
    backgroundColor: `${Colors.primary}08`, borderRadius: Radius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: `${Colors.primary}20`,
  },
  infoBoxText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  trackingBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    padding: Spacing.md, alignItems: 'center',
  },
  trackingBtnText: { ...Typography.bodyBold, color: Colors.white },
});
