import * as Notifications from 'expo-notifications';
import { NotificacionItem } from '@/components/cola/NotificacionItem';
import { QueueStatusCard } from '@/components/cola/QueueStatusCard';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { usePacienteCola } from '@/hooks/useCola';
import { useNotificaciones } from '@/hooks/useNotificaciones';
import { colaService } from '@/services/cola';
import { useTrackingStore } from '@/store/trackingStore';
import type { Urgencia } from '@/types/urgencia';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function InfoScreen() {
  const router = useRouter();
  const tracking             = useTrackingStore((s) => s.tracking);
  const setTracking          = useTrackingStore((s) => s.setTracking);
  const clearTracking        = useTrackingStore((s) => s.clearTracking);
  const localNotifications   = useTrackingStore((s) => s.localNotifications);

  const [codigo, setCodigo] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const {
    data: paciente,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = usePacienteCola(tracking?.codigoAcceso ?? null);

  const { data: notificaciones } = useNotificaciones(tracking?.codigoAcceso ?? null);

  async function handleEntrarConCodigo() {
    const trimmed = codigo.trim().toUpperCase();
    if (!trimmed) return;

    setIsValidating(true);
    setCodeError(null);

    try {
      const pacienteData = await colaService.getByCodigoAcceso(trimmed);
      const urgencia = pacienteData.urgenciaId as Urgencia;

      await setTracking({
        codigoAcceso: trimmed,
        urgencia: {
          _id: urgencia._id,
          nombre: urgencia.nombre,
          comuna: urgencia.comuna,
          direccion: urgencia.direccion,
        },
        triage: pacienteData.triage,
        horaIngreso: pacienteData.horaIngreso,
      });

      setCodigo('');

      void (async () => {
        try {
          const { status } = await Notifications.requestPermissionsAsync();
          if (status === 'granted') {
            const { data: token } = await Notifications.getExpoPushTokenAsync();
            await colaService.registerPushToken(trimmed, token);
          }
        } catch {
          // push unavailable without EAS projectId; silent fail
        }
      })();
    } catch {
      setCodeError('Código no encontrado. Verifica el código entregado por el personal.');
    } finally {
      setIsValidating(false);
    }
  }

  if (!tracking) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mi turno</Text>
        </View>

        <ScrollView contentContainerStyle={styles.emptyContent} keyboardShouldPersistTaps="handled">
          <View style={styles.emptyTop}>
            <Text style={styles.emptyIcon}>🏥</Text>
            <Text style={styles.emptyTitle}>Ingresa tu código de acceso</Text>
            <Text style={styles.emptySubtitle}>
              El personal de admisión te entregará un código al asignarte triage. Ingrésalo aquí para ver tu posición y tiempo de espera.
            </Text>
          </View>

          <View style={styles.codeForm}>
            <Text style={styles.codeLabel}>Código de acceso</Text>
            <TextInput
              style={[styles.codeInput, codeError && styles.codeInputError]}
              value={codigo}
              onChangeText={(t) => { setCodigo(t.toUpperCase()); setCodeError(null); }}
              placeholder="Ej: X4KP2M"
              placeholderTextColor={Colors.textDisabled}
              autoCapitalize="characters"
              maxLength={6}
              returnKeyType="go"
              onSubmitEditing={handleEntrarConCodigo}
            />
            {codeError && <Text style={styles.codeErrorText}>{codeError}</Text>}

            <Pressable
              style={[styles.submitBtn, (!codigo.trim() || isValidating) && styles.submitBtnDisabled]}
              onPress={handleEntrarConCodigo}
              disabled={!codigo.trim() || isValidating}
            >
              {isValidating ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={styles.submitBtnText}>Ver mi turno</Text>
              )}
            </Pressable>
          </View>

          <Pressable onPress={() => router.push('/')} style={styles.mapLink}>
            <Text style={styles.mapLinkText}>Ver mapa de urgencias →</Text>
          </Pressable>

          <Pressable onPress={() => router.push('/privacidad')} style={styles.privacidadLink}>
            <Text style={styles.privacidadLinkText}>Política de privacidad</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi turno</Text>
        {paciente?.estado === 'atendido' && (
          <Pressable onPress={clearTracking} style={styles.clearBtn}>
            <Text style={styles.clearText}>Limpiar</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
        }
      >
        <View style={styles.urgenciaInfo}>
          <Text style={styles.urgenciaNombre}>{tracking.urgencia.nombre}</Text>
          <Text style={styles.urgenciaComuna}>{tracking.urgencia.comuna}</Text>
        </View>

        {isLoading ? (
          <SkeletonCard height={220} />
        ) : error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>Error al cargar estado. Desliza para actualizar.</Text>
          </View>
        ) : paciente ? (
          <QueueStatusCard
            paciente={paciente}
            position={paciente.posicionEnCola}
            totalEnEspera={paciente.totalEnCola}
          />
        ) : null}

        {(() => {
          const dbNotifs = notificaciones ?? [];
          const dbIds = new Set(dbNotifs.map((n) => n._id));
          const extras = localNotifications.filter((n) => !dbIds.has(n._id));
          const all = [...dbNotifs, ...extras].sort(
            (a, b) => new Date(b.fechaEnvio).getTime() - new Date(a.fechaEnvio).getTime(),
          );
          if (all.length === 0) return null;
          return (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notificaciones</Text>
              {all.map((n) => (
                <NotificacionItem key={n._id} notificacion={n} />
              ))}
            </View>
          );
        })()}

        <View style={styles.refreshHint}>
          <Text style={styles.refreshHintText}>Actualización automática cada 15 segundos</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.white, paddingTop: 56, paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
  },
  headerTitle: { ...Typography.h2, color: Colors.textPrimary },
  clearBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    backgroundColor: `${Colors.primary}15`, borderRadius: Radius.full,
  },
  clearText: { ...Typography.captionBold, color: Colors.primary },

  // Empty state
  emptyContent: { flexGrow: 1, padding: Spacing.lg, gap: Spacing.xl },
  emptyTop: { alignItems: 'center', gap: Spacing.md, marginTop: Spacing.xl },
  emptyIcon: { fontSize: 52 },
  emptyTitle: { ...Typography.h2, color: Colors.textPrimary, textAlign: 'center' },
  emptySubtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  codeForm: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.md,
  },
  codeLabel: { ...Typography.bodyBold, color: Colors.textPrimary },
  codeInput: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md,
    padding: Spacing.md, fontSize: 22, fontWeight: '700', letterSpacing: 6,
    color: Colors.textPrimary, textAlign: 'center', backgroundColor: Colors.background,
  },
  codeInputError: { borderColor: Colors.primary },
  codeErrorText: { ...Typography.caption, color: Colors.primary, textAlign: 'center' },
  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    padding: Spacing.md, alignItems: 'center', height: 50, justifyContent: 'center',
  },
  submitBtnDisabled: { opacity: 0.45 },
  submitBtnText: { ...Typography.bodyBold, color: Colors.white },
  mapLink: { alignItems: 'center', paddingVertical: Spacing.sm },
  mapLinkText: { ...Typography.body, color: Colors.primary },
  privacidadLink: { alignItems: 'center', paddingVertical: Spacing.xs },
  privacidadLinkText: { ...Typography.caption, color: Colors.textDisabled },

  // Active tracking
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  urgenciaInfo: {
    backgroundColor: Colors.surface, padding: Spacing.md,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
  },
  urgenciaNombre: { ...Typography.bodyBold, color: Colors.textPrimary },
  urgenciaComuna: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  section: { gap: Spacing.sm },
  sectionTitle: { ...Typography.bodyBold, color: Colors.textPrimary, marginBottom: 4 },
  errorCard: {
    backgroundColor: `${Colors.primary}10`, padding: Spacing.md,
    borderRadius: Radius.md, borderWidth: 1, borderColor: `${Colors.primary}30`,
  },
  errorText: { ...Typography.body, color: Colors.primary, textAlign: 'center' },
  refreshHint: { alignItems: 'center', paddingVertical: Spacing.sm },
  refreshHintText: { ...Typography.caption, color: Colors.textDisabled },
});
