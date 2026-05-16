import { useEffect, useRef } from 'react';
import { Animated, Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Notificacion } from '@/types/notificacion';

const CAMPANA = require('@/assets/images/icons8-campana-30.png');

interface NotificationPopupProps {
  notificacion: Notificacion | null;
  onDismiss: () => void;
}

const TIPO_CONFIG: Record<string, { icon?: string; imageSource?: ImageSourcePropType; title: string; accent: string }> = {
  aumento_espera:   { icon: '⚠️',          title: 'Tiempo de espera aumentado', accent: Colors.saturation.saturada },
  atencion_proxima: { imageSource: CAMPANA, title: '¡Tu atención está próxima!', accent: Colors.primary },
  info:             { icon: 'ℹ️',          title: 'Información',                accent: Colors.textSecondary },
};

export function NotificationPopup({ notificacion, onDismiss }: NotificationPopupProps) {
  const translateY = useRef(new Animated.Value(-140)).current;
  const opacity    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!notificacion) return;

    translateY.setValue(-140);
    opacity.setValue(0);

    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 16, stiffness: 180 }),
      Animated.timing(opacity,    { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(handleDismiss, 6000);
    return () => clearTimeout(timer);
  }, [notificacion?._id]);

  function handleDismiss() {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -140, duration: 220, useNativeDriver: true }),
      Animated.timing(opacity,    { toValue: 0,    duration: 180, useNativeDriver: true }),
    ]).start(onDismiss);
  }

  if (!notificacion) return null;

  const config = TIPO_CONFIG[notificacion.tipo] ?? TIPO_CONFIG.info;

  return (
    <Animated.View
      style={[styles.popup, { transform: [{ translateY }], opacity }]}
      pointerEvents="box-none"
    >
      <View style={[styles.accentBar, { backgroundColor: config.accent }]} />
      <View style={styles.content}>
        {config.imageSource
          ? <Image source={config.imageSource} style={styles.iconImg} />
          : <Text style={styles.icon}>{config.icon}</Text>
        }
        <View style={styles.textBlock}>
          <Text style={styles.title}>{config.title}</Text>
          <Text style={styles.mensaje}>{notificacion.mensaje}</Text>
        </View>
        <Pressable onPress={handleDismiss} style={styles.closeBtn} hitSlop={10}>
          <Text style={styles.closeIcon}>✕</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  popup: {
    position: 'absolute',
    top: 52,
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 9999,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 20,
  },
  accentBar: { height: 4, width: '100%' },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  icon:      { fontSize: 24, marginTop: 2 },
  iconImg:   { width: 24, height: 24, marginTop: 2 },
  textBlock: { flex: 1, gap: 4 },
  title:     { ...Typography.bodyBold, color: Colors.textPrimary },
  mensaje:   { ...Typography.caption, color: Colors.textSecondary, lineHeight: 18 },
  closeBtn: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.border,
    alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  closeIcon: { fontSize: 10, color: Colors.textSecondary, fontWeight: '700' },
});
