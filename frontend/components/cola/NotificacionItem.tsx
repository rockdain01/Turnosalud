import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Notificacion } from '@/types/notificacion';

const TIPO_ICONS: Record<string, string> = {
  atencion_proxima: '🔔',
  aumento_espera: '⚠️',
  info: 'ℹ️',
};

interface NotificacionItemProps {
  notificacion: Notificacion;
}

export function NotificacionItem({ notificacion }: NotificacionItemProps) {
  const icon = TIPO_ICONS[notificacion.tipo] ?? '📢';
  const isImportant = notificacion.tipo === 'atencion_proxima';

  return (
    <View style={[styles.item, isImportant && styles.itemImportant]}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.content}>
        <Text style={styles.mensaje}>{notificacion.mensaje}</Text>
        <Text style={styles.fecha}>
          {new Date(notificacion.fechaEnvio).toLocaleTimeString('es-CL', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  itemImportant: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}08`,
  },
  icon: {
    fontSize: 20,
    marginTop: 2,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  mensaje: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  fecha: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
