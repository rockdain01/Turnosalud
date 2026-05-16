import { useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const BUSQUEDA = require('@/assets/images/icons8-busqueda-50.png');
import { useRouter } from 'expo-router';
import { useUrgencias } from '@/hooks/useUrgencias';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import type { Urgencia } from '@/types/urgencia';

const SATURATION_COLORS: Record<string, string> = {
  disponible: '#22C55E',
  saturada: '#F97316',
  colapsada: '#EF4444',
  sin_informacion: '#6B7280',
};

export function SearchOverlay() {
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const { data: urgencias } = useUrgencias();

  const results: Urgencia[] =
    query.trim().length < 1
      ? []
      : (urgencias ?? []).filter((u) => {
          const q = query.toLowerCase();
          return (
            u.nombre.toLowerCase().includes(q) ||
            u.comuna.toLowerCase().includes(q) ||
            u.direccion.toLowerCase().includes(q)
          );
        });

  const showResults = focused && results.length > 0;
  const showEmpty = focused && query.trim().length > 0 && results.length === 0;

  function handleSelect(u: Urgencia) {
    Keyboard.dismiss();
    setQuery('');
    setFocused(false);
    router.push(`/urgencia/${u._id}`);
  }

  function handleClear() {
    setQuery('');
    inputRef.current?.focus();
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* backdrop tap-to-dismiss */}
      {focused && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => { Keyboard.dismiss(); setFocused(false); setQuery(''); }}
        />
      )}

      <View style={styles.container}>
        <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
          <Image source={BUSQUEDA} style={styles.searchIcon} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Buscar urgencia o comuna..."
            placeholderTextColor={Colors.textDisabled}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            returnKeyType="search"
            clearButtonMode="never"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClear} style={styles.clearBtn} hitSlop={8}>
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>

        {showResults && (
          <FlatList
            style={styles.results}
            data={results}
            keyExtractor={(u) => u._id}
            keyboardShouldPersistTaps="always"
            renderItem={({ item: u }) => {
              const color = SATURATION_COLORS[u.estadoActual.nivelColapso] ?? SATURATION_COLORS.sin_informacion;
              return (
                <Pressable
                  style={({ pressed }) => [styles.resultItem, pressed && styles.resultItemPressed]}
                  onPress={() => handleSelect(u)}
                >
                  <View style={[styles.dot, { backgroundColor: color }]} />
                  <View style={styles.resultText}>
                    <Text style={styles.resultNombre} numberOfLines={1}>{u.nombre}</Text>
                    <Text style={styles.resultSub}>{u.comuna} · {u.estadoActual.tiempoEstimado} min espera</Text>
                  </View>
                  <Text style={styles.arrow}>›</Text>
                </Pressable>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}

        {showEmpty && (
          <View style={styles.results}>
            <View style={styles.emptyRow}>
              <Text style={styles.emptyText}>Sin resultados para "{query}"</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  container: {
    position: 'absolute',
    top: 56,
    left: Spacing.md,
    right: Spacing.md,
    zIndex: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  inputRowFocused: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    shadowOpacity: 0.08,
  },
  searchIcon: { width: 16, height: 16 },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    padding: 0,
  },
  clearBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  results: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    maxHeight: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  resultItemPressed: { backgroundColor: Colors.background },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  resultText: { flex: 1 },
  resultNombre: {
    ...Typography.bodyBold,
    color: Colors.textPrimary,
  },
  resultSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  arrow: {
    fontSize: 18,
    color: Colors.textDisabled,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  emptyRow: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
