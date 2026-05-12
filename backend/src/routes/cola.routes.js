const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");

function generarCodigoAcceso() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function calcularTiempoEstimado(pacientesEnEspera, personalDisponible, triage) {
  if (!personalDisponible || personalDisponible <= 0) return null;

  const minutosPorPaciente = 8;
  const factorTriage = triage <= 2 ? 0.5 : triage === 3 ? 1 : 1.3;

  return Math.ceil(
    ((pacientesEnEspera * minutosPorPaciente) / personalDisponible) * factorTriage
  );
}

router.post("/ingresar", async (req, res) => {
  try {
    console.log("BODY RECIBIDO:", req.body);
    const { urgenciaId, triage } = req.body;

    if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
      return res.status(400).json({ error: "ID de urgencia inválido" });
    }

    if (!triage || triage < 1 || triage > 5) {
      return res.status(400).json({ error: "Triage inválido. Debe estar entre 1 y 5" });
    }

    const urgencia = await Urgencia.findById(urgenciaId);

    if (!urgencia) {
      return res.status(404).json({ error: "Urgencia no encontrada" });
    }

    const { pacientesEnEspera, personalDisponible } = urgencia.estadoActual;

    const tiempoEstimado = calcularTiempoEstimado(
      pacientesEnEspera,
      personalDisponible,
      triage
    );

    if (tiempoEstimado === null) {
      return res.status(400).json({
        error: "No es posible calcular el tiempo estimado en este momento",
      });
    }

    const paciente = await PacienteCola.create({
      urgenciaId,
      codigoAcceso: generarCodigoAcceso(),
      triage,
      tiempoEstimado,
      estado: tiempoEstimado <= 15 ? "proximo" : "en_espera",
      ultimaActualizacion: new Date(),
    });

    urgencia.estadoActual.pacientesEnEspera += 1;
    urgencia.estadoActual.ultimaActualizacion = new Date();
    await urgencia.save();

    res.status(201).json({
      mensaje: "Paciente ingresado correctamente a la cola",
      paciente,
    });
  } catch (error) {
    console.error("Error ingresando paciente a cola:", error);
    res.status(500).json({ error: "Error ingresando paciente a cola" });
  }
});

router.get("/:codigoAcceso", async (req, res) => {
  try {
    const { codigoAcceso } = req.params;

    const paciente = await PacienteCola.findOne({ codigoAcceso }).populate("urgenciaId");

    if (!paciente) {
      return res.status(404).json({ error: "Código de acceso no encontrado" });
    }

    res.json(paciente);
  } catch (error) {
    console.error("Error obteniendo estado de espera:", error);
    res.status(500).json({ error: "Error obteniendo estado de espera" });
  }
});

module.exports = router;