# Backend TurnoSalud

Backend del proyecto **TurnoSalud**, encargado de gestionar las urgencias simuladas y exponer los endpoints necesarios para que el frontend consuma la información del sistema.

Actualmente el backend permite:

- consultar urgencias cercanas con datos simulados
- visualizar estado de colapso de cada urgencia
- ingresar pacientes a una cola de atención sin necesidad de crear cuenta
- generar un código único de acceso para seguimiento
- consultar el estado de espera mediante ese código

---

## Requisitos

- Node.js instalado
- Cuenta MongoDB Atlas
- Cuenta Render
- Visual Studio Code o cualquier editor de código
- Terminal funcional en Windows, PowerShell o CMD

---

## Estructura general

La carpeta `backend` tiene la siguiente estructura:

```txt
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── data/
│   │   └── urgenciasRM.js
│   ├── middlewares/
│   │   └── requireRole.js
│   ├── models/
│   │   ├── Urgencia.js
│   │   ├── PacienteCola.js
│   │   └── Notificacion.js
│   ├── routes/
│   │   ├── urgencias.routes.js
│   │   ├── cola.routes.js
│   │   ├── notificaciones.routes.js
│   │   └── demo.routes.js
│   ├── services/
│   │   ├── seedUrgencias.js
│   │   ├── calcularEstadoUrgencia.js
│   │   └── recalcularColaUrgencia.js
│   └── app.js
├── .env
├── package.json
└── README.md
```

---

## Instalación de dependencias

Dentro de la carpeta `backend`, ejecutar:

npm install

Si aún no están instaladas las dependencias principales, usar:

npm install express mongoose cors dotenv
npm install --save-dev nodemon

---

## Variables de entorno

Crear un archivo llamado `.env` dentro de la carpeta `backend` con el siguiente contenido:

PORT=3000
MONGO_URI=URI_ENTREGADA_POR_MONGODB_ATLAS

---

## Scripts recomendados en package.json

En el archivo `package.json` del backend, asegurarse de tener estos scripts:

"scripts": {
  "dev": "nodemon src/app.js",
  "start": "node src/app.js",
  "seed": "node src/services/seedUrgencias.js"
}

---

## Ejecutar el backend

Para levantar el servidor en modo desarrollo:

npm run dev

Si todo está correcto, la terminal debería mostrar algo similar a:

Servidor corriendo en puerto 3000
MongoDB conectado correctamente

---

## Cargar datos simulados

Para insertar urgencias y pacientes simulados en MongoDB Atlas:

```bash
npm run seed
```

El seed actual:

- inserta urgencias simuladas
- crea pacientes reales asociados a cada urgencia
- sincroniza estados iniciales de colapso
- permite pruebas dinámicas de atención y saturación

---

## Dataset actual de urgencias

Actualmente el sistema cuenta con un dataset simulado de múltiples centros médicos y urgencias distribuidos en distintas comunas de Santiago y la Región Metropolitana.

El dataset incluye:

- hospitales públicos
- clínicas privadas
- centros de atención de urgencia
- distintos niveles de colapso simulados

La información utilizada actualmente es simulada y fue diseñada para permitir:

- visualización realista en el mapa
- pruebas de integración frontend/backend
- simulación de tiempos de espera
- pruebas de filtros y estados de urgencia

---

## Archivo de datos principal

Las urgencias se encuentran definidas en:

src/data/urgenciasRM.js

Este archivo contiene:

- nombre del centro
- dirección
- comuna
- coordenadas geográficas
- capacidad base
- estado actual simulado

La lógica del seed se encuentra separada de los datos para facilitar:

- mantenimiento
- expansión futura
- reutilización del dataset
- trabajo colaborativo

---

## Endpoints disponibles

### URGENCIAS

#### Obtener todas las urgencias

GET https://turnosalud.onrender.com/urgencias

Devuelve todas las urgencias simuladas registradas en MongoDB.

Cada urgencia incluye:

- nombre
- dirección
- comuna
- coordenadas geográficas
- capacidad base
- estado de colapso
- tiempo estimado
- personal disponible

---

#### Obtener una urgencia por ID

GET https://turnosalud.onrender.com/urgencias/:id

Devuelve la información detallada de una urgencia específica.

---

### COLA DE PACIENTES

#### Ingresar paciente a la cola

POST https://turnosalud.onrender.com/cola/ingresar

Permite ingresar un paciente a la cola de atención sin necesidad de crear cuenta.

#### Body esperado

```json
{
  "urgenciaId": "ID_DE_URGENCIA",
  "triage": 3
}
```

#### Respuesta

El sistema genera automáticamente:

- código único de acceso
- tiempo estimado inicial
- estado del paciente
- registro en la cola

Además, si el tiempo estimado inicial es menor o igual a 5 minutos, el sistema genera automáticamente una notificación de atención próxima.

---

#### Consultar estado de paciente

GET https://turnosalud.onrender.com/cola/:codigoAcceso

Permite consultar:

- estado actual
- tiempo estimado
- urgencia asociada
- hora de ingreso
- última actualización
- posición dinámica en la cola

Ejemplo:

GET https://turnosalud.onrender.com/cola/GPDMFQ

Resultado esperado:
{
  "codigoAcceso": "GPDMFQ",
  "posicion": 2
}

---

#### Actualizar tiempo de espera

PUT https://turnosalud.onrender.com/cola/:codigoAcceso/actualizar

Simula el avance de la cola y actualiza automáticamente:

- tiempo estimado
- estado del paciente
- última actualización

#### Estados posibles

- en_espera
- proximo
- atendido

Cuando el tiempo estimado baja a 15 minutos o menos, el paciente cambia automáticamente al estado:

```txt
proximo
```

Cuando el tiempo estimado llega a 0:

```txt
atendido
```

---

#### Aumentar tiempo de espera por saturación

PUT https://turnosalud.onrender.com/cola/:urgenciaId/aumentar-espera

Permite aumentar el tiempo estimado de todos los pacientes activos de una urgencia.

#### Body esperado

```json
{
  "minutos": 25,
  "motivo": "alta demanda en la urgencia"
}
```

Este endpoint:

- aumenta automáticamente los tiempos estimados
- actualiza la última modificación de cada paciente
- puede generar notificaciones automáticas de aumento de espera
- evita repetir notificaciones dentro de una ventana de 15 minutos

---

### NOTIFICACIONES

#### Obtener notificaciones

GET https://turnosalud.onrender.com/notificaciones/:codigoAcceso

Permite consultar las notificaciones asociadas a un paciente.

Ejemplo:

GET https://turnosalud.onrender.com/notificaciones/GPDMFQ

---

#### Tipos de notificación implementados

Actualmente el sistema soporta:

- atencion_proxima
- aumento_espera
- info

---

#### Generación automática de notificaciones

El sistema genera automáticamente notificaciones cuando:

- un paciente entra directamente con tiempo estimado <= 5 minutos
- un paciente reduce su tiempo estimado a <= 5 minutos durante las actualizaciones
- el tiempo estimado aumenta considerablemente por saturación de la urgencia

Tipos actualmente implementados:

```txt
atencion_proxima
aumento_espera
info
```

Las notificaciones de aumento de espera se generan automáticamente cuando:

- el aumento supera los 20 minutos
- el paciente sigue activo en la cola
- no existe otra notificación reciente dentro de los últimos 15 minutos

Ejemplo:

```txt
Tu tiempo estimado aumentó de 20 a 45 minutos.
```

Esto permite simular avisos dinámicos relacionados tanto al avance como a la saturación de la atención.

---

#### Obtener pacientes de una urgencia

GET https://turnosalud.onrender.com/cola/urgencia/:urgenciaId

Permite obtener:

- pacientes activos
- pacientes atendidos
- historial total
- estado actual de la urgencia

---

#### Atender paciente manualmente

PUT https://turnosalud.onrender.com/cola/:codigoAcceso/atender

Permite:

- marcar paciente como atendido
- actualizar estado de urgencia
- disminuir saturación automáticamente

---

#### Reiniciar demo

POST https://turnosalud.onrender.com/demo/reset

Reinicia completamente el estado de demostración:

- elimina urgencias anteriores
- elimina pacientes anteriores
- elimina notificaciones
- vuelve a insertar dataset inicial
- crea pacientes simulados reales asociados a cada urgencia

Este endpoint fue diseñado para facilitar demostraciones y pruebas del sistema.

---

#### Health

```txt
GET https://turnosalud.onrender.com/health
```

Este endpoint permite verificar:

- estado del backend
- conexión con MongoDB Atlas
- disponibilidad general de la API

#### Flujo básico de demostración

1. Abrir:

```txt
https://turnosalud.onrender.com/health
```

Esto despierta Render y verifica conexión con MongoDB Atlas.

2. Abrir frontend Expo.

3. Verificar carga del mapa y estados de urgencia.

4. Utilizar Postman para:

- ingresar pacientes
- atender pacientes
- modificar saturación
- reiniciar demo

5. Verificar cambios dinámicos en frontend.

---

## Estados simulados disponibles

Actualmente las urgencias pueden encontrarse en tres estados:

- disponible
- saturada
- colapsada

Cada estado afecta automáticamente:

- pacientes en espera
- personal disponible
- tiempo estimado
- visualización esperada en frontend

---

## Integración esperada con frontend

El frontend y el sistema de mapa deben consumir principalmente:

```txt
GET https://turnosalud.onrender.com/urgencias
```

Cada objeto contiene:

- coordenadas geográficas
- estado de colapso
- tiempo estimado
- cantidad de pacientes en espera
- capacidad base
- información del centro médico

Esto permite renderizar marcadores y estados dinámicos directamente desde MongoDB Atlas mediante la API desplegada en Render.

---
## Deploy actual

Actualmente el backend se encuentra desplegado en Render y conectado a MongoDB Atlas.

### URL pública

```txt
https://turnosalud.onrender.com
```

---

## Arquitectura actual

```txt
Frontend Expo / React Native
↓
Backend Express desplegado en Render
↓
MongoDB Atlas
```
---

## Estado actual del proyecto

Actualmente el backend implementa funcionalidades correspondientes a:

### Sprint 1

- visualización de urgencias
- estados de colapso simulados
- tiempos estimados
- dataset geográfico persistente para integración con mapa
- filtros preparados para frontend

### Sprint 2

- ingreso automático a cola
- acceso mediante código único
- seguimiento del estado del paciente
- actualización dinámica del tiempo estimado
- estados dinámicos de atención
- sistema básico de notificaciones

---

## Roles y permisos simulados

El sistema actualmente implementa un sistema básico de control de acceso basado en roles para efectos de demostración y separación funcional del sistema.

Los roles disponibles actualmente son:

- paciente
- personal_medico
- jefe_turno
- admin_hospital

El sistema utiliza un middleware simple basado en headers HTTP para restringir el acceso a ciertos endpoints administrativos y operacionales.

### Header utilizado

```txt
x-role
```

Ejemplo:

```txt
x-role: jefe_turno
```

---

## Middleware implementado

El backend utiliza un middleware llamado:

```txt
requireRole
```

Este middleware permite:

- restringir acceso a endpoints críticos
- validar permisos mínimos
- simular separación de responsabilidades
- demostrar control de acceso sin autenticación compleja


---

## Endpoint protegido actualmente

### Ver cola completa de urgencia

```txt
GET /cola/urgencia/:urgenciaId
```

Roles permitidos:

- jefe_turno
- admin_hospital

---

## Respuestas de seguridad implementadas

### Rol no enviado

```http
401 Unauthorized
```

Ejemplo:

```json
{
  "error": "Rol no enviado. Debes incluir el header x-role."
}
```

---

### Rol sin permisos suficientes

```http
403 Forbidden
```

Ejemplo:

```json
{
  "error": "No tienes permiso para realizar esta acción."
}
```

---

## Consideración importante

El backend utiliza el plan gratuito de Render.

Si el servidor pasa un tiempo sin uso, la primera request puede tardar algunos segundos mientras el contenedor vuelve a iniciarse.

El sistema actual utiliza roles simulados orientados a demostración académica y validación funcional del MVP.

Actualmente NO se implementa:

- JWT
- autenticación real
- sesiones persistentes
- manejo de contraseñas
- autorización basada en usuarios reales

La arquitectura fue diseñada de esta forma para mantener el enfoque en:

- simulación operacional
- lógica de urgencias
- gestión dinámica de colas
- monitoreo clínico
- demostración funcional del sistema MVP

---

## Importante para el equipo

Cada vez que se modifique el dataset de urgencias, es necesario volver a ejecutar:

npm run seed

Esto reemplazará las urgencias anteriores por la nueva versión del dataset.

---

## Próximos pasos sugeridos

- integración completa con frontend y mapa
- filtros visuales por estado y tipo de centro
- simulación dinámica de aumento de espera
- notificaciones en tiempo real
- avance automático de cola
- panel administrativo para monitoreo
- sincronización periódica automática