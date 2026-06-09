const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const yaml = require("js-yaml");
const fs = require("fs");
const swaggerDoc = yaml.load(fs.readFileSync("./swagger-turnosalud.yaml", "utf8"));

// Configuración de variables de entorno
dotenv.config();

// Conexión a la base de datos
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Rutas existentes ──────────────────────────────────────────────────────────
app.use("/urgencias", require("./routes/urgencias.routes"));
app.use("/cola", require("./routes/cola.routes"));
app.use("/notificaciones", require("./routes/notificaciones.routes"));
app.use("/demo", require("./routes/demo.routes"));

// ── HU-15: Rutas de usuarios y autenticación ──────────────────────────────────
app.use("/usuarios", require("./routes/usuarios.routes"));


// ── HU-16: Política de privacidad ─────────────────────────────────────────────
app.use("/privacidad", require("./routes/privacidad.routes"));

// AGREGA ESTAS DOS LÍNEAS AQUÍ ABAJO (HU-20 y HU-21):
app.use("/reportes", require("./routes/reportes.routes"));
app.use("/personal", require("./routes/personal.routes"));

// ── Ruta principal ────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "API TurnoSalud funcionando" });
});
// ── Documentación Swagger ───────────────────────────────────────────────────
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/health", async (req, res) => {
  try {
    const mongoose = require("mongoose");

    res.json({
      status: "ok",
      mensaje: "TurnoSalud backend operativo",
      service: "TurnoSalud API",
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      timestamp: new Date(),
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      mensaje: "Error interno del servidor",
    });
  }
});
const mongoose = require("mongoose");

app.get("/debug-db", (req, res) => {
  res.json({
    dbName: mongoose.connection.name,
    host: mongoose.connection.host,
    readyState: mongoose.connection.readyState,
  });
});

// ── Inicialización del servidor ───────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

module.exports = app;