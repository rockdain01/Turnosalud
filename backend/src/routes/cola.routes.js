const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");
const Notificacion = require("../models/Notificacion");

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

    let notificacion = null;

    if (tiempoEstimado <= 5) {
      notificacion = await Notificacion.create({
        codigoAcceso: paciente.codigoAcceso,
        tipo: "atencion_proxima",
        mensaje: "Tu atención está próxima. Dirígete a la sala de espera.",
      });
    }

    urgencia.estadoActual.pacientesEnEspera += 1;
    urgencia.estadoActual.ultimaActualizacion = new Date();
    await urgencia.save();

    res.status(201).json({
      mensaje: "Paciente ingresado correctamente a la cola",
      paciente,
      notificacion,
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

router.put("/:codigoAcceso/actualizar", async (req, res) => {
  try {
    const { codigoAcceso } = req.params;

    const paciente = await PacienteCola.findOne({ codigoAcceso });

    if (!paciente) {
      return res.status(404).json({ error: "Código de acceso no encontrado" });
    }

    const tiempoAnterior = paciente.tiempoEstimado;

    const descuento = Math.floor(Math.random() * 11) + 5;
    const nuevoTiempo = Math.max(tiempoAnterior - descuento, 0);

    paciente.tiempoEstimado = nuevoTiempo;
    paciente.ultimaActualizacion = new Date();

    if (nuevoTiempo === 0) {
      paciente.estado = "atendido";
    } else if (nuevoTiempo <= 15) {
      paciente.estado = "proximo";
    } else {
      paciente.estado = "en_espera";
    }

    await paciente.save();

    let notificacion = null;

    if (nuevoTiempo <= 5) {
      const notificacionExistente = await Notificacion.findOne({
        codigoAcceso,
        tipo: "atencion_proxima",
      });

      if (!notificacionExistente) {
        notificacion = await Notificacion.create({
          codigoAcceso,
          tipo: "atencion_proxima",
          mensaje: "Tu atención está próxima. Dirígete a la sala de espera.",
        });
      }
    }

    res.json({
      mensaje: "Tiempo de espera actualizado correctamente",
      tiempoAnterior,
      tiempoNuevo: nuevoTiempo,
      estado: paciente.estado,
      paciente,
    });
  } catch (error) {
    console.error("Error actualizando tiempo de espera:", error);
    res.status(500).json({ error: "Error actualizando tiempo de espera" });
  }
});

module.exports = router;