const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Urgencia = require("../models/Urgencia");
const { obtenerPanelRed, actualizarCapacidadManual } = require('../controllers/urgencias.controller');
// IMPORTANTE: Asegúrate de importar tu middleware actual de auth JWT [cite: 39]
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');

router.get("/", async (req, res) => {
  try {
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

    const urgencia = await Urgencia.findById(id);

    if (!urgencia) {
      return res.status(404).json({ error: "Urgencia no encontrada" });
    }

    res.json(urgencia);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo urgencia" });
  }
});

router.get('/:hospitalId/panel', verificarToken, requireRolJWT('admin_hospital'), obtenerPanelRed);

// HU-19: Cambiar estado manualmente
router.patch('/:id/estado', verificarToken, requireRolJWT('admin_hospital'), actualizarCapacidadManual);

module.exports = router;