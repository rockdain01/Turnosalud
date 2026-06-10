import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { API_BASE_URL, ENDPOINTS } from '@/constants/api';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface Seccion {
  titulo: string;
  contenido: string;
}

interface PoliticaPrivacidad {
  titulo: string;
  version: string;
  fechaVigencia: string;
  leyAplicable: string;
  secciones: Seccion[];
}

export default function PrivacidadScreen() {
  const [politica, setPolitica] = useState<PoliticaPrivacidad | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}${ENDPOINTS.privacidad}`)
      .then((r) => r.json())
      .then((data: PoliticaPrivacidad) => setPolitica(data))
      .catch(() => setError('No se pudo cargar la política de privacidad'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error || !politica) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? 'Sin datos'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{politica.titulo}</Text>
        <Text style={styles.meta}>Versión {politica.version} · Vigente desde {politica.fechaVigencia}</Text>
        <View style={styles.leyBadge}>
          <Text style={styles.leyText}>{politica.leyAplicable}</Text>
        </View>
      </View>

      {politica.secciones.map((s, i) => (
        <View key={i} style={styles.seccion}>
          <Text style={styles.seccionTitulo}>{s.titulo}</Text>
          <Text style={styles.seccionContenido}>{s.contenido}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  errorText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  header: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm,
  },
  title: { ...Typography.h2, color: Colors.textPrimary },
  meta: { ...Typography.caption, color: Colors.textSecondary },
  leyBadge: {
    backgroundColor: `${Colors.primary}12`, borderRadius: Radius.sm,
    padding: Spacing.sm, borderWidth: 1, borderColor: `${Colors.primary}25`,
  },
  leyText: { ...Typography.captionBold, color: Colors.primary },
  seccion: {
    backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm,
  },
  seccionTitulo: { ...Typography.bodyBold, color: Colors.textPrimary },
  seccionContenido: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
});
