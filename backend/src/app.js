const express = require("express");
const cors = require("cors");
const urgenciasRoutes = require("./routes/urgencias.routes");
const colaRoutes = require("./routes/cola.routes");
const notificacionesRoutes = require("./routes/notificaciones.routes");
const demoRoutes = require("./routes/demo.routes");

require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/urgencias", urgenciasRoutes);
app.use("/cola", colaRoutes);
app.use("/notificaciones", notificacionesRoutes);
app.use("/demo", demoRoutes);
app.get("/", (req, res) => {
  res.json({ message: "API TurnoSalud funcionando" });
});
app.get("/health", async (req, res) => {
  try {
    const mongoose = require("mongoose");

    res.json({
      status: "ok",
      service: "TurnoSalud API",
      database:
        mongoose.connection.readyState === 1
          ? "connected"
          : "disconnected",
      timestamp: new Date(),
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
    });
  }
});
connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});