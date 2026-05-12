import { ThemedText } from '@/components/themed-text';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import urgenciasRM from '../../backend/src/data/urgenciasRM';

const colorPorEstado: Record<string, string> = {
  disponible: '#22c55e',
  saturada: '#f97316',
  colapsada: '#ef4444',
};

function HospitalMarker({ estado }: { estado: string }) {
  return (
    <View style={[styles.hospitalPin, { backgroundColor: colorPorEstado[estado] }]}>
      <Text style={styles.hospitalEmoji}>🏥</Text>
    </View>
  );
}

export default function HomeScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        setLoading(false);
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);
      setLoading(false);
    })();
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
          <ThemedText>Obteniendo ubicación...</ThemedText>
        </View>
      ) : (
        <MapView
          style={styles.map}
          initialRegion={region}
          showsUserLocation={false}
          showsMyLocationButton={true}
        >
          {/* Tu ubicación actual — pin azul normal */}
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

          {/* Hospitales con emoji 🏥 */}
          {urgenciasRM.map((hospital: any, index: number) => (
            <Marker
              key={index}
              coordinate={{
                latitude: hospital.ubicacion.lat,
                longitude: hospital.ubicacion.lng,
              }}
              title={hospital.nombre}
              description={`Estado: ${hospital.estadoActual.nivelColapso}`}
            >
              <HospitalMarker estado={hospital.estadoActual.nivelColapso} />
            </Marker>
          ))}
        </MapView>
      )}

      {errorMsg && (
        <View style={styles.errorBanner}>
          <ThemedText>⚠️ {errorMsg} — mostrando hospitales igual</ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    fontSize: 18,
  },
});