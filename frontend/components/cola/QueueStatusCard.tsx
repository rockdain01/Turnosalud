import { Colors, ESTADO_LABELS, Radius, Spacing, TRIAGE_LABELS, Typography } from '@/constants/theme';
import type { PacienteCola } from '@/types/cola';
import { StyleSheet, Text, View } from 'react-native';

interface QueueStatusCardProps {
  paciente: PacienteCola;
  position?: number | null;
  totalEnEspera?: number | null;
}

export function QueueStatusCard({ paciente, position, totalEnEspera }: QueueStatusCardProps) {
  const estadoColor = Colors.estado[paciente.estado] ?? Colors.textSecondary;
  const estadoLabel = ESTADO_LABELS[paciente.estado] ?? paciente.estado;
  const triageLabel = TRIAGE_LABELS[paciente.triage] ?? `Triage ${paciente.triage}`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.codigoLabel}>Código de acceso</Text>
          <Text style={styles.codigo}>{paciente.codigoAcceso}</Text>
        </View>
        <View style={[styles.estadoBadge, { backgroundColor: `${estadoColor}20`, borderColor: estadoColor }]}>
          <Text style={[styles.estadoText, { color: estadoColor }]}>{estadoLabel}</Text>
        </View>
      </View>

      {paciente.estado !== 'atendido' && (
        <>
          {position != null && (
            <View style={styles.positionSection}>
              <Text style={styles.positionLabel}>
                {position === 1 ? 'Eres el próximo' : 'Pacientes antes que tú'}
              </Text>
              {position > 1 && (
                <View style={styles.positionRow}>
                  <Text style={styles.positionValue}>{position - 1}</Text>
                  {totalEnEspera != null && (
                    <Text style={styles.positionTotal}>de {totalEnEspera - 1}</Text>
                  )}
                </View>
              )}
              <Text style={styles.positionSubLabel}>Posición #{position} en cola</Text>
            </View>
          )}
          <View style={styles.timerSection}>
            <Text style={styles.timerLabel}>Tiempo estimado de espera</Text>
            <View style={styles.timerRow}>
              <Text style={styles.timerValue}>{paciente.tiempoEstimado}</Text>
              <Text style={styles.timerUnit}>min</Text>
            </View>
          </View>
        </>
      )}

      {paciente.estado === 'atendido' && (
        <View style={styles.atendidoSection}>
          <Text style={styles.atendidoEmoji}>✅</Text>
          <Text style={styles.atendidoText}>Ya fuiste atendido</Text>
        </View>
      )}

      <View style={styles.footer}>
        <FooterItem label="Triage" value={`${paciente.triage} - ${triageLabel}`} />
        <FooterItem
          label="Ingreso"
          value={new Date(paciente.horaIngreso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
        />
      </View>
    </View>
  );
}

function FooterItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.footerItem}>
      <Text style={styles.footerLabel}>{label}</Text>
      <Text style={styles.footerValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  codigoLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  codigo: {
    ...Typography.h3,
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  estadoBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  estadoText: {
    ...Typography.captionBold,
  },
  positionSection: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    backgroundColor: `${Colors.primary}06`,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: `${Colors.primary}20`,
  },
  positionLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  positionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  positionValue: {
    fontSize: 48,
    fontWeight: '700',
    color: Colors.primary,
    lineHeight: 56,
  },
  positionTotal: {
    ...Typography.h3,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  positionSubLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  timerSection: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    backgroundColor: `${Colors.primary}08`,
    borderRadius: Radius.md,
  },
  timerLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  timerValue: {
    fontSize: 56,
    fontWeight: '700',
    color: Colors.primary,
    lineHeight: 64,
  },
  timerUnit: {
    ...Typography.h3,
    color: Colors.primary,
    marginBottom: 8,
  },
  atendidoSection: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  atendidoEmoji: {
    fontSize: 40,
  },
  atendidoText: {
    ...Typography.h3,
    color: Colors.saturation.disponible,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerItem: {
    flex: 1,
  },
  footerLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  footerValue: {
    ...Typography.captionBold,
    color: Colors.textPrimary,
  },
});
