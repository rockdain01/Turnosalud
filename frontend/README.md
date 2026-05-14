# Frontend TurnoSalud

Frontend móvil de **TurnoSalud**, desarrollado con Expo y React Native. Su objetivo es permitir que el paciente visualice urgencias en un mapa, revise su nivel de colapso e ingrese a una cola de atención.

---

## Rol del frontend móvil

Este frontend está pensado para el **paciente**.

El paciente puede:

- ver urgencias en el mapa
- revisar el estado de colapso de cada urgencia
- consultar tiempo estimado de espera
- ingresar a una cola de atención
- recibir un código de seguimiento
- consultar su estado de atención
- ver notificaciones asociadas a su código

El paciente no debe poder:

- resetear la demo
- atender pacientes
- modificar tiempos de espera
- ver todas las colas administrativas
- cambiar estados de hospitales

Esas acciones corresponden al panel web administrativo o a herramientas de prueba.

---

## Tecnologías utilizadas

- Expo
- React Native
- TypeScript
- react-native-maps
- expo-location

---

## Instalación

Dentro de la carpeta `frontend`:

```bash
npm install
```

---

## Ejecutar aplicación

```bash
npx expo start
```

Luego abrir con:

- Expo Go en celular
- emulador Android
- simulador iOS
- navegador, si aplica

---

## API utilizada

El frontend consume el backend desplegado en Render:

```txt
https://turnosalud.onrender.com
```

Endpoint principal del mapa:

```txt
GET https://turnosalud.onrender.com/urgencias
```

---

## Flujo principal del paciente

```txt
Paciente abre aplicación
↓
Visualiza mapa de urgencias
↓
Toca una urgencia
↓
Ve detalle del centro médico
↓
Decide ingresar a cola
↓
Backend genera código de seguimiento
↓
App guarda o muestra el código
↓
Paciente revisa su estado de espera
↓
Paciente recibe notificaciones de atención próxima
```

---

## Pantallas recomendadas

### 1. Mapa de urgencias

Debe consumir:

```txt
GET /urgencias
```

Debe mostrar:

- nombre del centro
- marcador geográfico
- color según estado de colapso
- ubicación del usuario, si existe permiso

Estados visuales sugeridos:

```txt
disponible → verde
saturada → naranjo
colapsada → rojo
```

---

### 2. Detalle de urgencia

Al tocar una urgencia, se debe mostrar:

- nombre
- dirección
- comuna
- estado actual
- pacientes en espera
- tiempo estimado
- personal disponible

---

### 3. Ingreso a cola

Desde el detalle de una urgencia, el usuario puede ingresar a la cola.

Endpoint:

```txt
POST /cola/ingresar
```

Body esperado:

```json
{
  "urgenciaId": "ID_DE_URGENCIA",
  "triage": 3
}
```

Respuesta esperada:

- datos del paciente
- código de acceso
- estado inicial
- tiempo estimado
- notificación, si corresponde

---

### 4. Código de seguimiento

Después de ingresar a cola, la app debe mostrar claramente:

```txt
Tu código de seguimiento: ABC123
```

Recomendado:

- guardar código localmente
- permitir copiar código
- redirigir a pantalla de seguimiento

---

### 5. Seguimiento de paciente

Endpoint:

```txt
GET /cola/:codigoAcceso
```

Debe mostrar:

- estado del paciente
- tiempo estimado
- urgencia asociada
- última actualización

Estados posibles:

```txt
en_espera
proximo
atendido
```

---

### 6. Notificaciones

Endpoint:

```txt
GET /notificaciones/:codigoAcceso
```

Debe mostrar avisos asociados al paciente.

Ejemplo:

```txt
Tu atención está próxima. Dirígete a la sala de espera.
```

---

## Refresco automático

El mapa debe actualizar periódicamente sus datos para reflejar cambios del backend.

Recomendación:

```txt
cada 5 a 10 segundos
```

Esto permite que se vean cambios como:

- aumento de saturación
- disminución de colapso
- cambios de color
- variación del tiempo estimado

---

## Manejo de carga y errores

La app debe considerar:

- backend de Render dormido
- carga inicial lenta
- error de conexión
- lista vacía de urgencias
- código de paciente inexistente
- permisos de ubicación denegados

Mensaje sugerido:

```txt
Cargando información del sistema...
```

o:

```txt
No se pudo conectar con el backend. Intenta nuevamente.
```

---

## Separación de roles

El frontend móvil corresponde al rol paciente.

Las acciones administrativas deben realizarse desde un panel web separado.

### Paciente

Usa:

```txt
GET /urgencias
POST /cola/ingresar
GET /cola/:codigoAcceso
GET /notificaciones/:codigoAcceso
```

### Admin

Debe usar un panel web para:

```txt
GET /cola/urgencia/:urgenciaId
PUT /cola/:codigoAcceso/atender
POST /demo/reset
```

---

## Consideración importante

El backend está desplegado en Render con plan gratuito.

Si el servidor pasa un tiempo sin uso, la primera carga puede tardar algunos segundos mientras el servicio vuelve a iniciarse.