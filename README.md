# TurnoSalud

TurnoSalud es una aplicación móvil desarrollada para visualizar el estado de urgencias médicas en tiempo real y permitir el seguimiento dinámico de pacientes en cola de atención.

El sistema busca ayudar a los usuarios a tomar mejores decisiones respecto a qué centro de urgencia acudir, entregando información actualizada sobre niveles de colapso, tiempos estimados de espera y estado general de cada centro médico.

---

# Funcionalidades principales

- visualización de urgencias en mapa interactivo
- estados dinámicos de colapso
- ingreso de pacientes a cola de atención
- seguimiento de estado de atención
- notificaciones dinámicas
- persistencia cloud mediante MongoDB Atlas

---

# Arquitectura general

```txt
Frontend Expo / React Native
↓
Backend Express desplegado en Render
↓
MongoDB Atlas
```

---

# Tecnologías utilizadas

## Frontend

- Expo
- React Native
- TypeScript
- react-native-maps

## Backend

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- Render

---

# Estructura del proyecto

```txt
TURNOSALUD/
├── backend/
│   └── README.md
│
├── frontend/
│   └── README.md
│
└── README.md
```

---

# Instalación del frontend

```bash
cd frontend
npm install
npx expo start
```

---

# Instalación del backend

```bash
cd backend
npm install
npm run dev
```

---

# Backend desplegado

```txt
https://turnosalud.onrender.com
```

---

# Documentación adicional

## Backend

```txt
/backend/README.md
```

## Frontend

```txt
/frontend/README.md
```

---

# Consideración importante

El backend utiliza el plan gratuito de Render.

Si el servidor pasa un tiempo sin uso, la primera request puede tardar algunos segundos mientras el contenedor vuelve a iniciarse.