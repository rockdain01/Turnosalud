import { ThemedText } from '@/components/themed-text';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

const urgenciasRM = [
  { nombre: "Hospital Clínico Sur", ubicacion: { lat: -33.456, lng: -70.648 }, estado: "disponible" },
  { nombre: "Urgencia Central Norte", ubicacion: { lat: -33.417, lng: -70.653 }, estado: "saturada" },
  { nombre: "Clínica Metropolitana", ubicacion: { lat: -33.432, lng: -70.61 }, estado: "colapsada" },
  { nombre: "Hospital San José", ubicacion: { lat: -33.413, lng: -70.653 }, estado: "saturada" },
  { nombre: "Hospital Barros Luco Trudeau", ubicacion: { lat: -33.492, lng: -70.649 }, estado: "colapsada" },
  { nombre: "Hospital El Salvador", ubicacion: { lat: -33.436, lng: -70.626 }, estado: "saturada" },
  { nombre: "Hospital Sótero del Río", ubicacion: { lat: -33.576, lng: -70.579 }, estado: "colapsada" },
  { nombre: "Hospital San Borja Arriarán", ubicacion: { lat: -33.454, lng: -70.641 }, estado: "disponible" },
  { nombre: "Hospital Félix Bulnes", ubicacion: { lat: -33.428, lng: -70.735 }, estado: "saturada" },
  { nombre: "Hospital Padre Hurtado", ubicacion: { lat: -33.535, lng: -70.642 }, estado: "disponible" },
  { nombre: "Clínica Santa María", ubicacion: { lat: -33.423, lng: -70.625 }, estado: "disponible" },
  { nombre: "Clínica Alemana", ubicacion: { lat: -33.386, lng: -70.572 }, estado: "saturada" },
  { nombre: "Clínica Las Condes", ubicacion: { lat: -33.391, lng: -70.536 }, estado: "disponible" },
  { nombre: "Hospital La Florida", ubicacion: { lat: -33.523, lng: -70.599 }, estado: "saturada" },
  { nombre: "Hospital de Maipú", ubicacion: { lat: -33.511, lng: -70.784 }, estado: "colapsada" },
  { nombre: "Hospital San Juan de Dios", ubicacion: { lat: -33.443, lng: -70.681 }, estado: "saturada" },
  { nombre: "Clínica Dávila", ubicacion: { lat: -33.421, lng: -70.648 }, estado: "disponible" },
  { nombre: "Hospital Parroquial de San Bernardo", ubicacion: { lat: -33.592, lng: -70.706 }, estado: "saturada" },
];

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
          {urgenciasRM.map((hospital, index) => (
            <Marker
              key={index}
              coordinate={{
                latitude: hospital.ubicacion.lat,
                longitude: hospital.ubicacion.lng,
              }}
              title={hospital.nombre}
              description={`Estado: ${hospital.estado}`}
            >
              <HospitalMarker estado={hospital.estado} />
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