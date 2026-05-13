# Frontend TurnoSalud

Aplicación móvil desarrollada con Expo y React Native para visualizar el estado de urgencias de la Región Metropolitana mediante un mapa interactivo conectado al backend de TurnoSalud.

El frontend consume una API pública desplegada en Render y permite mostrar:

- urgencias disponibles en el mapa
- estados de colapso dinámicos
- tiempos estimados de espera
- ubicación actual del usuario
- visualización por colores según nivel de saturación

---

# Tecnologías utilizadas

- Expo
- React Native
- TypeScript
- react-native-maps
- expo-location

---

# Instalación

Instalar dependencias:

```bash
npm install
```

Iniciar Expo:

```bash
npx expo start
```

---

# API utilizada

El frontend consume la API pública desplegada en Render:

```txt
https://turnosalud.onrender.com
```

---

# Endpoint principal del mapa

```txt
GET https://turnosalud.onrender.com/urgencias
```

Este endpoint entrega todas las urgencias necesarias para construir el mapa.

---

# Consumo de API

La aplicación utiliza:

```ts
const API_URL = 'https://turnosalud.onrender.com/urgencias';
```

Ejemplo de consumo:

```ts
useEffect(() => {
  async function cargarUrgencias() {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      setUrgencias(data);
    } catch (error) {
      console.error('Error cargando urgencias:', error);
    }
  }

  cargarUrgencias();
}, []);
```

---

# Coordenadas utilizadas en el mapa

Cada urgencia posee coordenadas:

```txt
ubicacion.lat
ubicacion.lng
```

Ejemplo de marcador:

```tsx
<Marker
  coordinate={{
    latitude: hospital.ubicacion.lat,
    longitude: hospital.ubicacion.lng,
  }}
  title={hospital.nombre}
  description={`Estado: ${hospital.estadoActual.nivelColapso}`}
/>
```

---

# Funcionalidades implementadas

- mapa interactivo de urgencias RM
- consumo de API en tiempo real
- marcadores dinámicos según estado
- colores por nivel de colapso
- integración con backend desplegado
- conexión con MongoDB Atlas
- visualización de ubicación del usuario

---

# Arquitectura general

```txt
Expo Go / React Native
↓
Backend Express desplegado en Render
↓
MongoDB Atlas
```

---

# Consideraciones

El backend está desplegado en Render utilizando el plan gratuito.

Si el servidor pasa un tiempo sin uso, la primera request puede demorar algunos segundos mientras el contenedor vuelve a iniciarse.

En caso de carga lenta:
- esperar algunos segundos
- volver a intentar la solicitud

---