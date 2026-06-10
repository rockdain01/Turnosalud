const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Urgencia = require("../models/Urgencia");
const AuditoriaLog = require("../models/AuditoriaLog");
const { obtenerPanelRed, actualizarCapacidadManual } = require('../controllers/urgencias.controller');
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');
const verificarVigenciaManual = require('../services/verificarVigenciaManual');

// admin_sistema bypasses; all other roles must match urgenciaAsignada
function checkUrgenciaOwnership(paramName = 'id') {
  return (req, res, next) => {
    if (req.usuario.rol === 'admin_sistema') return next();
    const urgenciaId = req.params[paramName];
    if (!urgenciaId || !req.usuario.urgenciaAsignada ||
        req.usuario.urgenciaAsignada.toString() !== urgenciaId) {
      return res.status(403).json({ error: 'Solo puedes gestionar tu urgencia asignada.' });
    }
    next();
  };
}

router.get("/", async (req, res) => {
  try {
    await verificarVigenciaManual();
    const urgencias = await Urgencia.find();
    res.json(urgencias);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo urgencias" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "ID de urgencia inválido" });
    }

    await verificarVigenciaManual();
    const urgencia = await Urgencia.findById(id);

    if (!urgencia) {
      return res.status(404).json({ error: "Urgencia no encontrada" });
    }

    res.json(urgencia);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo urgencia" });
  }
});

// HU-18: Panel comparativo
router.get(
  '/:hospitalId/panel',
  verificarToken,
  requireRolJWT('admin_hospital', 'admin_sistema'),
  checkUrgenciaOwnership('hospitalId'),
  obtenerPanelRed
);

// HU-19: Cambiar estado manualmente
router.patch(
  '/:id/estado',
  verificarToken,
  requireRolJWT('admin_hospital', 'admin_sistema'),
  checkUrgenciaOwnership('id'),
  actualizarCapacidadManual
);

// HU-19: Historial de cambios manuales de estado
router.get(
  '/:id/estado/historial',
  verificarToken,
  requireRolJWT('admin_hospital', 'admin_sistema'),
  checkUrgenciaOwnership('id'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const limite = parseInt(req.query.limite) || 20;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'ID de urgencia inválido' });
      }

      const urgencia = await Urgencia.findById(id);
      if (!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

      const logs = await AuditoriaLog.find({
        urgenciaId: id,
        accion: 'actualizacion_capacidad_manual'
      })
        .sort({ createdAt: -1 })
        .limit(limite);

      const historial = logs.map(log => {
        const match = log.detalle?.match(/De (.+) a (.+) \(Vigencia: (\d+) min\)/);
        return {
          timestamp: log.createdAt,
          adminId: log.realizadoPor,
          estadoAnterior: match?.[1] ?? null,
          estadoNuevo: match?.[2] ?? null,
          vigenciaMinutos: match ? parseInt(match[3]) : null,
        };
      });

      res.json({ urgenciaId: id, historial });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// HU-17: Analytics fire-and-forget
router.post('/:id/ruta-solicitada', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID de urgencia inválido' });
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
