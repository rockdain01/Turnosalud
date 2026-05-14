import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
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
};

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

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('No se pudieron cargar las urgencias');
        }

        const data = await response.json();
        setUrgencias(data);
      } catch (error) {
        console.error(error);
        setErrorMsg('Error cargando datos del sistema');
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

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

          {urgencias.map((hospital) => (
            <Marker
              key={hospital._id}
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
});