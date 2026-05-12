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
│   │   └── PacienteCola.js
│   ├── routes/
│   │   ├── urgencias.routes.js
│   │   └── cola.routes.js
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

## Endpoints disponibles

---

# URGENCIAS

## Obtener todas las urgencias

GET http://localhost:3000/urgencias

Devuelve una lista con todas las urgencias simuladas almacenadas en MongoDB.

---

## Obtener una urgencia por ID

GET http://localhost:3000/urgencias/:id

Devuelve la información detallada de una urgencia específica.

---

# COLA DE PACIENTES

## Ingresar paciente a la cola

POST http://localhost:3000/cola/ingresar

Permite registrar a un paciente en la cola de atención sin necesidad de crear cuenta.

### Body (JSON)

{
  "urgenciaId": "ID_DE_URGENCIA",
  "triage": 3
}

### Respuesta esperada

{
  "mensaje": "Paciente ingresado correctamente a la cola",
  "paciente": {
    "codigoAcceso": "GPDMFQ",
    "tiempoEstimado": 44,
    "estado": "en_espera"
  }
}

### Qué hace este endpoint

- valida que la urgencia exista
- valida que el triage esté entre 1 y 5
- calcula un tiempo estimado de espera
- genera un código único de acceso
- registra al paciente en la cola
- aumenta la cantidad de pacientes en espera de esa urgencia

---

## Consultar estado por código de acceso

GET http://localhost:3000/cola/:codigoAcceso

Ejemplo:

GET http://localhost:3000/cola/GPDMFQ

Permite consultar el estado del paciente usando únicamente su código de acceso.

### Devuelve

- urgencia asociada
- tiempo estimado
- estado actual
- triage
- hora de ingreso
- última actualización

Esto permite cumplir la lógica de acceso rápido sin necesidad de cuenta de usuario.

---

## Ejemplo de estructura de una urgencia

La API devuelve objetos con una estructura similar a esta:

{
  "_id": "69edb0f0e8d3a32028f6ce95",
  "nombre": "Hospital Clínico Sur",
  "direccion": "Av. Matta 1200",
  "comuna": "Santiago",
  "ubicacion": {
    "lat": -33.456,
    "lng": -70.648
  },
  "capacidadBase": 50,
  "estadoActual": {
    "nivelColapso": "disponible",
    "pacientesEnEspera": 8,
    "personalDisponible": 6,
    "tiempoEstimado": 15,
    "ultimaActualizacion": "2026-04-14T21:26:08.447Z"
  }
}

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

## Importante para el equipo

Cada vez que se modifique el dataset de urgencias, es necesario volver a ejecutar:

npm run seed

Esto reemplazará las urgencias anteriores por la nueva versión del dataset.

---

## Estado actual del proyecto

Actualmente ya se encuentra implementado:

- HU-01 → Visualización de urgencias
- HU-02 → Estado de colapso
- HU-03 → Filtros base preparados para integración frontend
- HU-04 → Cálculo simulado de colapso
- HU-05 → Primera estimación de tiempo de espera
- HU-06 → Ingreso automático a cola
- HU-07 → Acceso sin cuenta mediante código único
- HU-08 → Seguimiento inicial del tiempo estimado

---

## Próximos pasos sugeridos

- integrar frontend con `/urgencias`
- conectar mapa real con Google Maps o alternativa
- mejorar actualización automática del tiempo estimado
- implementar notificación cuando la atención esté próxima
- generar aviso si el tiempo aumenta considerablemente
- agregar lógica de avance real de cola
- mejorar estados del paciente (próximo / atendido / finalizado)
- implementar filtros por estado y tipo de centro