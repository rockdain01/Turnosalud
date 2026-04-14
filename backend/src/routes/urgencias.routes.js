const express = require("express");
const router = express.Router();
const Urgencia = require("../models/Urgencia");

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
    const urgencia = await Urgencia.findById(req.params.id);

    if (!urgencia) {
      return res.status(404).json({ error: "Urgencia no encontrada" });
    }

    res.json(urgencia);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo urgencia" });
  }
});

module.exports = router;