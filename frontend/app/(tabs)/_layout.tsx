import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';
import { useTrackingStore } from '@/store/trackingStore';
import { usePacienteCola } from '@/hooks/useCola';
import { Ionicons } from '@expo/vector-icons';

function MapIcon({ focused }: { focused: boolean }) {
  return (
    <Ionicons name="map" size={24} color={focused ? Colors.primary : Colors.textSecondary} />
  );
}

function InfoIcon({ focused }: { focused: boolean }) {
  const tracking = useTrackingStore((s) => s.tracking);
  const { data: paciente } = usePacienteCola(tracking?.codigoAcceso ?? null);
  const hasActive = tracking && paciente?.estado !== 'atendido';

  return (
    <View>
      <Ionicons name="medical" size={24} color={focused ? Colors.primary : Colors.textSecondary} />
      {hasActive && <View style={styles.badge} />}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ focused }) => <MapIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Mi turno',
          tabBarIcon: ({ focused }) => <InfoIcon focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopColor: '#E8ECEF',
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
    paddingTop: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
});
