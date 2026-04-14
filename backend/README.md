# Backend TurnoSalud

Backend del proyecto **TurnoSalud**, encargado de gestionar las urgencias simuladas y exponer los endpoints necesarios para que el frontend consuma la información del sistema.

## Requisitos
- Node.js instalado
- Docker Desktop corriendo
- Visual Studio Code o cualquier editor de código
- Terminal funcional en Windows, PowerShell o CMD

## Estructura general
La carpeta `backend` tiene la siguiente estructura:

backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Urgencia.js
│   ├── routes/
│   │   └── urgencias.routes.js
│   ├── services/
│   │   └── seedUrgencias.js
│   └── app.js
├── .env
├── package.json
└── README.md

## Instalación de dependencias
Dentro de la carpeta `backend`, ejecutar:

npm install

Si aún no están instaladas las dependencias principales, usar:

npm install express mongoose cors dotenv
npm install --save-dev nodemon

## Levantar MongoDB con Docker
Para iniciar una instancia local de MongoDB en Docker, ejecutar:

docker run -d --name mongo-turnosalud -p 27017:27017 mongo

Si el contenedor ya existe pero está detenido, iniciarlo con:

docker start mongo-turnosalud

Para verificar que está corriendo:

docker ps

## Variables de entorno
Crear un archivo llamado `.env` dentro de la carpeta `backend` con el siguiente contenido:

PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/turnosalud

## Scripts recomendados en package.json
En el archivo `package.json` del backend, asegurarse de tener estos scripts:

"scripts": {
  "dev": "nodemon src/app.js",
  "start": "node src/app.js",
  "seed": "node src/services/seedUrgencias.js"
}

## Ejecutar el backend
Para levantar el servidor en modo desarrollo:

npm run dev

Si todo está correcto, la terminal debería mostrar algo similar a:

Servidor corriendo en puerto 3000
Mongo conectado

## Cargar datos simulados
Para insertar urgencias simuladas en la base de datos local:

npm run seed

Esto permitirá poblar MongoDB con datos iniciales para trabajar con el frontend y las historias del Sprint 1.

## Endpoints disponibles

### Obtener todas las urgencias
GET http://localhost:3000/urgencias

Devuelve una lista con todas las urgencias simuladas almacenadas en MongoDB.

### Obtener una urgencia por ID
GET http://localhost:3000/urgencias/:id

Devuelve la información detallada de una urgencia específica.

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


## Próximos pasos sugeridos
- agregar endpoint para consultar una urgencia por id
- integrar el frontend con `/urgencias`
- implementar cola simulada de pacientes
- agregar acceso mediante código único para pacientes
- construir notificaciones y actualización de tiempos en etapas posteriores