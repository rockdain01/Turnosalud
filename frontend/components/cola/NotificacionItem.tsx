import { Image, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Notificacion } from '@/types/notificacion';

const CAMPANA = require('@/assets/images/icons8-campana-30.png');

const TIPO_ICONS: Record<string, string> = {
  aumento_espera: '⚠️',
  info: 'ℹ️',
};

interface NotificacionItemProps {
  notificacion: Notificacion;
}

export function NotificacionItem({ notificacion }: NotificacionItemProps) {
  const isImportant = notificacion.tipo === 'atencion_proxima';
  const emojiIcon = TIPO_ICONS[notificacion.tipo] ?? '📢';

  return (
    <View style={[styles.item, isImportant && styles.itemImportant]}>
      {isImportant
        ? <Image source={CAMPANA} style={styles.iconImg} />
        : <Text style={styles.icon}>{emojiIcon}</Text>
      }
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
  iconImg: {
    width: 20,
    height: 20,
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
