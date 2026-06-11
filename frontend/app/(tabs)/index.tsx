import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { SearchOverlay } from '@/components/map/SearchOverlay';

const API_URL = 'https://turnosalud.onrender.com/urgencias';

type Urgencia = {
  _id: string;
  nombre: string;
  comuna: string;
  ubicacion: {
    lat: number;
    lng: number;
  };
  estadoActual: {
    nivelColapso: string;
    pacientesEnEspera: number;
    tiempoEstimado: number;
  };
};

const colorPorEstado: Record<string, string> = {
  disponible: '#22c55e',
  saturada: '#f97316',
  colapsada: '#ef4444',
  sin_informacion: '#6b7280',
};

const NIVELES_COLAPSO = [
  { key: 'disponible', label: 'Disponible', color: '#22c55e' },
  { key: 'saturada', label: 'Saturada', color: '#f97316' },
  { key: 'colapsada', label: 'Colapsada', color: '#ef4444' },
  { key: 'sin_informacion', label: 'Sin info', color: '#6b7280' },
] as const;

function HospitalMarker({ estado }: { estado: string }) {
  return (
    <View style={[styles.hospitalPin, { backgroundColor: colorPorEstado[estado] || '#6b7280' }]}>
      <Text style={styles.hospitalEmoji}>H</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [urgencias, setUrgencias] = useState<Urgencia[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState<Set<string>>(new Set());

  async function fetchUrgencias() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('No se pudieron cargar las urgencias');
      const data = await response.json();
      setUrgencias(data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    async function cargarDatos() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const currentLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });
          setLocation(currentLocation);
        } else {
          setErrorMsg('Permiso de ubicación denegado');
        }

        await fetchUrgencias();
      } catch (error) {
        console.error(error);
        setErrorMsg('Error cargando datos del sistema');
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();

    const interval = setInterval(fetchUrgencias, 30_000);
    return () => clearInterval(interval);
  }, []);

  function toggleFiltro(nivel: string) {
    setFiltros((prev) => {
      const next = new Set(prev);
      if (next.has(nivel)) next.delete(nivel);
      else next.add(nivel);
      return next;
    });
  }

  const urgenciasFiltradas = filtros.size === 0
    ? urgencias
    : urgencias.filter((u) => filtros.has(u.estadoActual.nivelColapso));

  const region = {
    latitude: -33.47,
    longitude: -70.64,
    latitudeDelta: 0.28,
    longitudeDelta: 0.28,
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
          <Text>Obteniendo datos...</Text>
        </View>
      ) : (
        <MapView
          style={styles.map}
          initialRegion={region}
          showsUserLocation={false}
          showsMyLocationButton={true}
        >
          {location && (
            <Marker
              coordinate={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }}
              title="Mi ubicación"
              description="Estás aquí"
              pinColor="blue"
            />
          )}

          {urgenciasFiltradas.map((hospital) => (
            <Marker
              key={`${hospital._id}-${hospital.estadoActual.nivelColapso}`}
              coordinate={{
                latitude: hospital.ubicacion.lat,
                longitude: hospital.ubicacion.lng,
              }}
              title={hospital.nombre}
              description={`Estado: ${hospital.estadoActual.nivelColapso} | Espera: ${hospital.estadoActual.tiempoEstimado} min`}
              onCalloutPress={() => router.push(`/urgencia/${hospital._id}`)}
            >
              <HospitalMarker estado={hospital.estadoActual.nivelColapso} />
            </Marker>
          ))}
        </MapView>
      )}

      <View style={styles.filterBar}>
        {NIVELES_COLAPSO.map((n) => {
          const active = filtros.has(n.key);
          return (
            <TouchableOpacity
              key={n.key}
              onPress={() => toggleFiltro(n.key)}
              style={[
                styles.filterPill,
                { borderColor: n.color, backgroundColor: active ? n.color : 'rgba(255,255,255,0.9)' },
              ]}
            >
              <Text style={[styles.filterPillText, { color: active ? '#fff' : n.color }]}>
                {n.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <SearchOverlay />

      {errorMsg && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: {
    width: '100%',
    height: '100%',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  errorText: {
    color: 'white',
  },
  hospitalPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  hospitalEmoji: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  filterBar: {
    position: 'absolute',
    top: 108,
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 3,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
});