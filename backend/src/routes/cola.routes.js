const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const calcularEstadoUrgencia = require("../services/calcularEstadoUrgencia");
const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");
const Notificacion = require("../models/Notificacion");
const recalcularColaUrgencia = require("../services/recalcularColaUrgencia");
// ✅ CAMBIO 1: Se reemplaza requireRole (x-role sin JWT) por verificarToken + requireRolJWT
const { verificarToken, requireRolJWT } = require("../middlewares/authJWT");
const { sendExpoPush } = require("../services/sendPush");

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

// ─── POST /cola/ingresar ──────────────────────────────────────────────────────
// Sin cambios de acceso: cualquiera puede ingresar un paciente a la cola
router.post("/ingresar", async (req, res) => {
  try {
    // ✅ CAMBIO 2: Se elimina el console.log de debug que exponía datos en producción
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

    const pacientesActuales = await PacienteCola.countDocuments({
      urgenciaId: urgencia._id,
      estado: { $in: ["en_espera", "proximo"] },
    });

    const tiempoEstimado = calcularTiempoEstimado(
      pacientesActuales,
      urgencia.estadoActual.personalDisponible,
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

    const pacientesEnEspera = await PacienteCola.countDocuments({
      urgenciaId: urgencia._id,
      estado: { $in: ["en_espera", "proximo"] },
    });

    const nuevoEstado = calcularEstadoUrgencia(pacientesEnEspera, urgencia.capacidadBase);
    urgencia.estadoActual = nuevoEstado;
    await urgencia.save();

    await recalcularColaUrgencia(urgencia._id, urgencia.estadoActual.personalDisponible);

    const pacienteActualizado = await PacienteCola.findById(paciente._id);

    let notificacion = null;
    if (pacienteActualizado.tiempoEstimado <= 15) {
      notificacion = await Notificacion.create({
        codigoAcceso: pacienteActualizado.codigoAcceso,
        tipo: "atencion_proxima",
        mensaje: "Tu atención está próxima. Dirígete a la sala de espera.",
        fechaEnvio: new Date(),
      });
      sendExpoPush(pacienteActualizado.pushToken, 'Tu atención está próxima', 'Dirígete a la sala de espera.').catch(() => {});
    }

    res.status(201).json({
      mensaje: "Paciente ingresado correctamente a la cola",
      paciente: pacienteActualizado,
      estadoUrgencia: urgencia.estadoActual,
      notificacion,
    });
  } catch (error) {
    console.error("Error ingresando paciente a cola:", error);
    res.status(500).json({ error: "Error ingresando paciente a cola" });
  }
});

// ─── GET /cola/sala-publica/:urgenciaId ──────────────────────────────────────
// Público — solo datos de display para pantalla sala espera (sin auth)
router.get("/sala-publica/:urgenciaId", async (req, res) => {
  try {
    const { urgenciaId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
      return res.status(400).json({ error: "ID de urgencia inválido" });
    }
    const urgencia = await Urgencia.findById(urgenciaId);
    if (!urgencia) {
      return res.status(404).json({ error: "Urgencia no encontrada" });
    }
    const pacientes = await PacienteCola.find({
      urgenciaId,
      estado: { $in: ["en_espera", "proximo"] },
    }).sort({ estado: 1, triage: 1, tiempoEstimado: 1, horaIngreso: 1 });

    res.json({
      urgencia: {
        id: urgencia._id,
        nombre: urgencia.nombre,
        comuna: urgencia.comuna,
        tiempoEstimado: urgencia.estadoActual.tiempoEstimado,
      },
      pacientesActivos: pacientes.map((p) => ({
        _id: p._id,
        codigoAcceso: p.codigoAcceso,
        triage: p.triage,
        tiempoEstimado: p.tiempoEstimado,
        estado: p.estado,
      })),
    });
  } catch (error) {
    console.error("Error sala pública:", error);
    res.status(500).json({ error: "Error obteniendo datos de sala" });
  }
});

// ─── GET /cola/:codigoAcceso ──────────────────────────────────────────────────
// Sin cambios de acceso: el paciente consulta su propio estado con su código
router.get("/:codigoAcceso", async (req, res) => {
  try {
    const { codigoAcceso } = req.params;

    const paciente = await PacienteCola.findOne({ codigoAcceso }).populate("urgenciaId");

    if (!paciente) {
      return res.status(404).json({ error: "Código de acceso no encontrado" });
    }

    let posicionEnCola = null;
    let totalEnCola = null;

    if (paciente.estado === "en_espera" || paciente.estado === "proximo") {
      const activos = await PacienteCola.find({
        urgenciaId: paciente.urgenciaId._id ?? paciente.urgenciaId,
        estado: { $in: ["en_espera", "proximo"] },
      }).sort({ triage: 1, horaIngreso: 1 });

      totalEnCola = activos.length;
      const idx = activos.findIndex((p) => p.codigoAcceso === codigoAcceso);
      posicionEnCola = idx === -1 ? null : idx + 1;
    }

    res.json({ ...paciente.toObject(), posicionEnCola, totalEnCola });
  } catch (error) {
    console.error("Error obteniendo estado de espera:", error);
    res.status(500).json({ error: "Error obteniendo estado de espera" });
  }
});

// ─── PUT /cola/:codigoAcceso/actualizar ───────────────────────────────────────
// Sin cambios de acceso por ahora (lógica de simulación)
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

    const urgencia = await Urgencia.findById(paciente.urgenciaId);
    const pacientesEnEspera = await PacienteCola.countDocuments({
      urgenciaId: paciente.urgenciaId,
      estado: { $in: ["en_espera", "proximo"] },
    });

    const nuevoEstado = calcularEstadoUrgencia(pacientesEnEspera, urgencia.capacidadBase);
    urgencia.estadoActual = nuevoEstado;
    await urgencia.save();

    let notificacion = null;
    if (nuevoTiempo <= 15) {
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
        sendExpoPush(paciente.pushToken, 'Tu atención está próxima', 'Dirígete a la sala de espera.').catch(() => {});
      }
    }

    res.json({
      mensaje: "Tiempo de espera actualizado correctamente",
      tiempoAnterior,
      tiempoNuevo: nuevoTiempo,
      estado: paciente.estado,
      estadoUrgencia: urgencia.estadoActual,
      paciente,
      notificacion,
    });
  } catch (error) {
    console.error("Error actualizando tiempo de espera:", error);
    res.status(500).json({ error: "Error actualizando tiempo de espera" });
  }
});

// ─── PUT /cola/:urgenciaId/aumentar-espera ────────────────────────────────────
// ✅ CAMBIO 3: Se agrega verificarToken + requireRolJWT + validación por hospital
router.put(
  "/:urgenciaId/aumentar-espera",
  verificarToken,
  requireRolJWT("jefe_turno", "admin_hospital", "admin_sistema"),
  async (req, res) => {
    try {
      const { urgenciaId } = req.params;
      const { minutos, motivo } = req.body;

      if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
        return res.status(400).json({ error: "ID de urgencia inválido" });
      }

      if (req.usuario.rol !== "admin_sistema") {
        if (!req.usuario.urgenciaAsignada ||
            req.usuario.urgenciaAsignada.toString() !== urgenciaId) {
          return res.status(403).json({
            error: "Solo puedes modificar la cola de tu urgencia asignada.",
          });
        }
      }

      const urgencia = await Urgencia.findById(urgenciaId);
      if (!urgencia) {
        return res.status(404).json({ error: "Urgencia no encontrada" });
      }

      const aumento = minutos || 10;

      const pacientes = await PacienteCola.find({
        urgenciaId,
        estado: { $in: ["en_espera", "proximo"] },
      });

      const notificacionesCreadas = [];

      for (const paciente of pacientes) {
        const tiempoAnterior = paciente.tiempoEstimado;
        const nuevoTiempo = tiempoAnterior + aumento;

        paciente.tiempoEstimado = nuevoTiempo;
        paciente.estado = nuevoTiempo <= 15 ? "proximo" : "en_espera";
        paciente.ultimaActualizacion = new Date();

        await paciente.save();

        if (aumento > 20) {
          const hace15Minutos = new Date(Date.now() - 15 * 60 * 1000);

          const notificacionReciente = await Notificacion.findOne({
            codigoAcceso: paciente.codigoAcceso,
            tipo: "aumento_espera",
            fechaEnvio: { $gte: hace15Minutos },
          });

          if (!notificacionReciente) {
            const notificacion = await Notificacion.create({
              codigoAcceso: paciente.codigoAcceso,
              tipo: "aumento_espera",
              mensaje: `Tu tiempo estimado aumentó de ${tiempoAnterior} a ${nuevoTiempo} minutos. Motivo: ${
                motivo || "alta demanda en la urgencia"
              }.`,
              fechaEnvio: new Date(),
            });
            sendExpoPush(
              paciente.pushToken,
              'Tiempo de espera aumentado',
              `Tu tiempo estimado aumentó de ${tiempoAnterior} a ${nuevoTiempo} min.`
            ).catch(() => {});
            notificacionesCreadas.push(notificacion);
          }
        }
      }

      const pacientesActualizados = await PacienteCola.find({
        urgenciaId,
        estado: { $in: ["en_espera", "proximo"] },
      });

      res.json({
        mensaje: "Tiempo de espera aumentado por saturación",
        aumentoMinutos: aumento,
        pacientesAfectados: pacientesActualizados.length,
        notificacionesCreadas: notificacionesCreadas.length,
        pacientes: pacientesActualizados,
      });
    } catch (error) {
      console.error("Error aumentando tiempo de espera:", error);
      res.status(500).json({ error: "Error aumentando tiempo de espera" });
    }
  }
);

// ─── PUT /cola/:codigoAcceso/atender ─────────────────────────────────────────
// ✅ CAMBIO 4: Se agrega verificarToken + requireRolJWT + validación por hospital
router.put(
  "/:codigoAcceso/atender",
  verificarToken,
  requireRolJWT("personal_medico", "jefe_turno", "admin_hospital", "admin_sistema"),
  async (req, res) => {
    try {
      const { codigoAcceso } = req.params;

      const paciente = await PacienteCola.findOne({ codigoAcceso });

      if (!paciente) {
        return res.status(404).json({ error: "Código de acceso no encontrado" });
      }

      if (req.usuario.rol !== "admin_sistema") {
        if (!req.usuario.urgenciaAsignada ||
            req.usuario.urgenciaAsignada.toString() !== paciente.urgenciaId.toString()) {
          return res.status(403).json({
            error: "Solo puedes atender pacientes de tu urgencia asignada.",
          });
        }
      }

      paciente.estado = "atendido";
      paciente.tiempoEstimado = 0;
      paciente.ultimaActualizacion = new Date();

      await paciente.save();

      const urgencia = await Urgencia.findById(paciente.urgenciaId);
      const pacientesEnEspera = await PacienteCola.countDocuments({
        urgenciaId: paciente.urgenciaId,
        estado: { $in: ["en_espera", "proximo"] },
      });

      const nuevoEstado = calcularEstadoUrgencia(pacientesEnEspera, urgencia.capacidadBase);
      urgencia.estadoActual = nuevoEstado;
      await urgencia.save();

      await recalcularColaUrgencia(paciente.urgenciaId, urgencia.estadoActual.personalDisponible);

      res.json({
        mensaje: "Paciente atendido correctamente",
        paciente,
        estadoUrgencia: urgencia.estadoActual,
      });
    } catch (error) {
      console.error("Error atendiendo paciente:", error);
      res.status(500).json({ error: "Error atendiendo paciente" });
    }
  }
);

// ─── GET /cola/urgencia/:urgenciaId ──────────────────────────────────────────
// ✅ CAMBIO 5: Se reemplaza requireRole (x-role) por verificarToken + requireRolJWT
//             Se agrega validación de acceso por urgencia asignada
router.get(
  "/urgencia/:urgenciaId",
  verificarToken,
  requireRolJWT("personal_medico", "jefe_turno", "admin_hospital", "admin_sistema"),
  async (req, res) => {
    try {
      const { urgenciaId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
        return res.status(400).json({ error: "ID de urgencia inválido" });
      }

      if (req.usuario.rol !== "admin_sistema") {
        if (!req.usuario.urgenciaAsignada ||
            req.usuario.urgenciaAsignada.toString() !== urgenciaId) {
          return res.status(403).json({
            error: "Solo puedes ver la cola de tu urgencia asignada.",
          });
        }
      }

      const urgencia = await Urgencia.findById(urgenciaId);
      if (!urgencia) {
        return res.status(404).json({ error: "Urgencia no encontrada" });
      }

      const pacientes = await PacienteCola.find({ urgenciaId });

      const pacientesActivos = pacientes
        .filter((p) => p.estado === "en_espera" || p.estado === "proximo")
        .sort((a, b) => {
          const prioridadEstado = { proximo: 0, en_espera: 1 };
          const estadoA = prioridadEstado[a.estado] ?? 99;
          const estadoB = prioridadEstado[b.estado] ?? 99;

          if (estadoA !== estadoB) return estadoA - estadoB;
          if (a.triage !== b.triage) return a.triage - b.triage;
          if (a.tiempoEstimado !== b.tiempoEstimado) return a.tiempoEstimado - b.tiempoEstimado;
          return new Date(a.horaIngreso) - new Date(b.horaIngreso);
        });

      const pacientesAtendidos = pacientes.filter((p) => p.estado === "atendido");

      res.json({
        urgencia: {
          id: urgencia._id,
          nombre: urgencia.nombre,
          comuna: urgencia.comuna,
          estadoActual: urgencia.estadoActual,
        },
        resumen: {
          totalPacientesHistorico: pacientes.length,
          pacientesActivos: pacientesActivos.length,
          pacientesAtendidos: pacientesAtendidos.length,
        },
        criterioOrden:
          "Pacientes activos ordenados por estado de atención, triage, menor tiempo estimado y hora de ingreso.",
        pacientesActivos,
        pacientesAtendidos,
        pacientes,
      });
    } catch (error) {
      console.error("Error obteniendo pacientes de urgencia:", error);
      res.status(500).json({ error: "Error obteniendo pacientes de urgencia" });
    }
  }
);

// ─── POST /cola/urgencia/:urgenciaId/mensaje-masivo ───────────────────────────
// ✅ CAMBIO 6: Se agrega verificarToken + requireRolJWT + validación por hospital
router.post(
  "/urgencia/:urgenciaId/mensaje-masivo",
  verificarToken,
  requireRolJWT("jefe_turno", "admin_hospital", "admin_sistema"),
  async (req, res) => {
    try {
      const { urgenciaId } = req.params;
      const { mensaje, tipo } = req.body;

      if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
        return res.status(400).json({ error: "ID de urgencia inválido" });
      }

      if (!mensaje || mensaje.trim() === "") {
        return res.status(400).json({ error: "Debe ingresar un mensaje válido" });
      }

      if (req.usuario.rol !== "admin_sistema") {
        if (!req.usuario.urgenciaAsignada ||
            req.usuario.urgenciaAsignada.toString() !== urgenciaId) {
          return res.status(403).json({
            error: "Solo puedes enviar mensajes a pacientes de tu urgencia asignada.",
          });
        }
      }

      const urgencia = await Urgencia.findById(urgenciaId);
      if (!urgencia) {
        return res.status(404).json({ error: "Urgencia no encontrada" });
      }

      const pacientesActivos = await PacienteCola.find({
        urgenciaId,
        estado: { $in: ["en_espera", "proximo"] },
      });

      const notificaciones = pacientesActivos.map((paciente) => ({
        codigoAcceso: paciente.codigoAcceso,
        tipo: tipo || "info",
        mensaje,
        fechaEnvio: new Date(),
      }));

      if (notificaciones.length > 0) {
        await Notificacion.insertMany(notificaciones);
      }

      res.json({
        mensaje: "Mensaje masivo enviado correctamente",
        urgencia: urgencia.nombre,
        pacientesNotificados: notificaciones.length,
        contenido: mensaje,
      });
    } catch (error) {
      console.error("Error enviando mensaje masivo:", error);
      res.status(500).json({ error: "Error enviando mensaje masivo" });
    }
  }
);

// ─── PUT /cola/:codigoAcceso/push-token ──────────────────────────────────────
router.put("/:codigoAcceso/push-token", async (req, res) => {
  try {
    const { codigoAcceso } = req.params;
    const { pushToken } = req.body;

    if (!pushToken) return res.status(400).json({ error: "pushToken es requerido" });

    const paciente = await PacienteCola.findOneAndUpdate(
      { codigoAcceso },
      { pushToken },
      { new: true }
    );

    if (!paciente) return res.status(404).json({ error: "Código de acceso no encontrado" });

    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;