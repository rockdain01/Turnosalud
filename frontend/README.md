# Frontend TurnoSalud

App móvil para pacientes. Desarrollada con Expo + React Native. Permite ver urgencias en un mapa, consultar el estado de colapso de cada una e ingresar un código de acceso para seguir el turno en cola.

---

## Tecnologías

| Herramienta | Versión |
|---|---|
| Expo SDK | ~54 |
| React Native | 0.81.5 |
| TypeScript | ~5.9 |
| Expo Router | ~6 (file-based routing) |
| TanStack React Query | ^5 |
| Zustand | ^5 |
| react-native-maps | 1.20.1 |
| expo-location | ~19 |
| AsyncStorage | ^3 |

---

## Instalación y ejecución

```bash
cd frontend
npm install
npx expo start
```

Abre con Expo Go en celular, emulador Android o simulador iOS.

---

## Estructura de pantallas

La app usa Expo Router con dos tabs y una ruta de detalle:

```
app/
├── _layout.tsx          ← root layout: QueryClientProvider + NotificationWatcher
├── (tabs)/
│   ├── index.tsx        ← tab "Mapa"
│   └── explore.tsx      ← tab "Mi turno"
└── urgencia/[id].tsx    ← detalle de urgencia (stack modal)
```

---

## Tab "Mapa" — `(tabs)/index.tsx`

Muestra un `MapView` centrado en Santiago.

- Llama `GET /urgencias` al montar (fetch directo, una sola carga).
- Pinta un marcador circular por cada urgencia, coloreado según nivel de colapso:

```
disponible → verde  (#22c55e)
saturada   → naranjo (#f97316)
colapsada  → rojo   (#ef4444)
```

- Si el usuario concede permisos de ubicación, agrega un marcador azul en su posición.
- Al presionar el callout de un marcador navega a `/urgencia/:id`.
- Muestra un `SearchOverlay` encima del mapa.

---

## Tab "Mi turno" — `(tabs)/explore.tsx`

Dos estados posibles:

### Sin código activo

Muestra formulario para ingresar el código de acceso (6 caracteres, en mayúsculas). Al confirmar:

1. Llama `GET /cola/:codigoAcceso` para validar.
2. Si existe, guarda el tracking en Zustand + AsyncStorage.
3. Redirige al estado con turno activo.

El código lo entrega el personal de admisión al asignar triage, no se genera desde la app.

### Con código activo

- Muestra nombre y comuna de la urgencia.
- Tarjeta `QueueStatusCard` con estado, posición en cola y tiempo estimado.
- Lista de notificaciones (DB + notificaciones locales sintéticas).
- Pull-to-refresh manual + polling automático cada 15 segundos.
- Botón "Limpiar" disponible cuando el estado es `atendido`.

---

## Detalle de urgencia — `urgencia/[id].tsx`

Accesible desde el mapa al tocar el callout de un marcador.

Muestra:
- Nombre, dirección, comuna y badge de saturación.
- Grid de stats: tiempo estimado, pacientes en cola, personal disponible, capacidad base.
- Aviso explicando que el código lo entrega el personal de admisión.
- Botón "Ver mi turno activo" si ya hay un tracking guardado.

---

## Polling y caché

Intervalos definidos en `constants/api.ts`:

| Recurso | Intervalo |
|---|---|
| `/urgencias` | 30 segundos |
| `/cola/:codigo` | 15 segundos |
| `/notificaciones/:codigo` | 20 segundos |

El mapa no usa React Query — carga urgencias una sola vez al montar.

---

## Notificaciones — `NotificationWatcher`

Componente invisible montado en el root layout. Observa dos cosas:

1. **Notificaciones de base de datos**: detecta nuevas entradas de tipo `atencion_proxima` o `aumento_espera` y las muestra como popup.
2. **Cambio en `tiempoEstimado`**: si el tiempo sube respecto al poll anterior, genera una notificación sintética local con la diferencia de minutos.

Los popups se muestran de a uno, en cola FIFO.

---

## Estado global — `store/trackingStore.ts`

Zustand store con persistencia en AsyncStorage (clave `@turnosalud_tracking`).

Campos del tracking:
```ts
{
  codigoAcceso: string
  urgencia: { _id, nombre, comuna, direccion }
  triage: number
  horaIngreso: string
}
```

Se carga desde AsyncStorage al iniciar la app (`loadFromStorage` en `_layout.tsx`).

---

## Cliente HTTP — `services/apiClient.ts`

Wrapper sobre `fetch` con base URL `https://turnosalud.onrender.com`.

- Lanza `ApiError` con status HTTP si la respuesta no es ok.
- Métodos: `get`, `post`, `put`, `delete`.
- Usado por `services/cola.ts`, `services/urgencias.ts`, `services/notificaciones.ts`.

---

## Consideración: backend en Render

El backend usa plan gratuito. Si estuvo inactivo, la primera petición puede tardar varios segundos mientras el servidor se levanta.

---

## Separación de roles

Esta app es solo para pacientes. Las acciones administrativas (atender paciente, ver cola completa de una urgencia, reset de demo) no están expuestas en esta interfaz. Esas acciones se hacen desde el panel web.
