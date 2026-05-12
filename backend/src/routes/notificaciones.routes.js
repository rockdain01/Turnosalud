const express = require("express");
const router = express.Router();

const Notificacion = require("../models/Notificacion");

router.get("/:codigoAcceso", async (req, res) => {
  try {
    const { codigoAcceso } = req.params;

    const notificaciones = await Notificacion.find({ codigoAcceso }).sort({
      fechaEnvio: -1,
    });

    res.json(notificaciones);
  } catch (error) {
    console.error("Error obteniendo notificaciones:", error);
    res.status(500).json({ error: "Error obteniendo notificaciones" });
  }
});

module.exports = router;