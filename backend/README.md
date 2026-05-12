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
- Docker Desktop corriendo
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
│   ├── models/
│   │   ├── Urgencia.js
│   │   ├── PacienteCola.js
│   │   └── Notificacion.js
│   ├── routes/
│   │   ├── urgencias.routes.js
│   │   ├── cola.routes.js
│   │   └── notificaciones.routes.js
│   ├── services/
│   │   └── seedUrgencias.js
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

## Levantar MongoDB con Docker

Para iniciar una instancia local de MongoDB en Docker, ejecutar:

docker run -d --name mongo-turnosalud -p 27017:27017 mongo

Si el contenedor ya existe pero está detenido, iniciarlo con:

docker start mongo-turnosalud

Para verificar que está corriendo:

docker ps

---

## Variables de entorno

Crear un archivo llamado `.env` dentro de la carpeta `backend` con el siguiente contenido:

PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/turnosalud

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
Mongo conectado

---

## Cargar datos simulados

Para insertar urgencias simuladas en la base de datos local:

npm run seed

Esto permitirá poblar MongoDB con datos iniciales para trabajar con el frontend y las historias del Sprint 1.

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

GET http://localhost:3000/urgencias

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

GET http://localhost:3000/urgencias/:id

Devuelve la información detallada de una urgencia específica.

---

### COLA DE PACIENTES

#### Ingresar paciente a la cola

POST http://localhost:3000/cola/ingresar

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

GET http://localhost:3000/cola/:codigoAcceso

Permite consultar:

- estado actual
- tiempo estimado
- urgencia asociada
- hora de ingreso
- última actualización

Ejemplo:

GET http://localhost:3000/cola/GPDMFQ

---

#### Actualizar tiempo de espera

PUT http://localhost:3000/cola/:codigoAcceso/actualizar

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

### NOTIFICACIONES

#### Obtener notificaciones

GET http://localhost:3000/notificaciones/:codigoAcceso

Permite consultar las notificaciones asociadas a un paciente.

Ejemplo:

GET http://localhost:3000/notificaciones/GPDMFQ

---

#### Tipos de notificación implementados

Actualmente el sistema soporta:

- atencion_proxima
- aumento_espera (preparado para futuras etapas)
- info

---

#### Generación automática de notificaciones

El sistema genera automáticamente una notificación cuando:

- un paciente entra directamente con tiempo estimado <= 5 minutos
- un paciente reduce su tiempo estimado a <= 5 minutos durante las actualizaciones

Esto permite simular avisos de atención próxima sin necesidad de autenticación o cuentas de usuario.

---

## Flujo básico de trabajo recomendado

1. Levantar Docker
2. Iniciar MongoDB local
3. Crear archivo `.env`
4. Instalar dependencias
5. Ejecutar `npm run seed`
6. Ejecutar `npm run dev`
7. Probar en navegador o Postman:
   - http://localhost:3000/
   - http://localhost:3000/urgencias
   - POST /cola/ingresar
   - GET /cola/:codigoAcceso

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

GET http://localhost:3000/urgencias

Cada objeto contiene:

- coordenadas
- estado de colapso
- tiempo estimado
- capacidad
- información del centro

Esto permite renderizar marcadores y estados dinámicos directamente desde MongoDB.

---

## Estado actual del proyecto

Actualmente el backend implementa funcionalidades correspondientes a:

### Sprint 1

- visualización de urgencias
- estados de colapso simulados
- tiempos estimados
- dataset geográfico para integración con mapa
- filtros preparados para frontend

### Sprint 2

- ingreso automático a cola
- acceso mediante código único
- seguimiento del estado del paciente
- actualización dinámica del tiempo estimado
- estados dinámicos de atención
- sistema básico de notificaciones

---

## Próximos pasos sugeridos

- integración completa con frontend y mapa
- filtros visuales por estado y tipo de centro
- simulación dinámica de aumento de espera
- notificaciones en tiempo real
- avance automático de cola
- panel administrativo para monitoreo
- sincronización periódica automática

---

## Importante para el equipo

Cada vez que se modifique el dataset de urgencias, es necesario volver a ejecutar:

npm run seed

Esto reemplazará las urgencias anteriores por la nueva versión del dataset.

---