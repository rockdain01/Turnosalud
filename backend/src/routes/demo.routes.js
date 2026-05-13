const express = require("express");
const router = express.Router();

const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");
const Notificacion = require("../models/Notificacion");
const urgencias = require("../data/urgenciasRM");

function generarCodigoAcceso() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

router.post("/reset", async (req, res) => {
  try {
    await Urgencia.deleteMany({});
    await PacienteCola.deleteMany({});
    await Notificacion.deleteMany({});

    const urgenciasCreadas = await Urgencia.insertMany(urgencias);

    const pacientesParaCrear = [];

    urgenciasCreadas.forEach((urgencia) => {
      const cantidadPacientes = urgencia.estadoActual.pacientesEnEspera;

      for (let i = 0; i < cantidadPacientes; i++) {
        pacientesParaCrear.push({
          urgenciaId: urgencia._id,
          codigoAcceso: generarCodigoAcceso(),
          triage: 3,
          tiempoEstimado: urgencia.estadoActual.tiempoEstimado,
          estado: "en_espera",
          ultimaActualizacion: new Date(),
        });
      }
    });

    await PacienteCola.insertMany(pacientesParaCrear);

    res.json({
      mensaje: "Demo reiniciada correctamente",
      urgenciasCreadas: urgenciasCreadas.length,
      pacientesCreados: pacientesParaCrear.length,
    });
  } catch (error) {
    console.error("Error reiniciando demo:", error);
    res.status(500).json({
      error: "Error reiniciando demo",
    });
  }
});

module.exports = router;