const mongoose = require("mongoose");

const notificacionSchema = new mongoose.Schema({
  codigoAcceso: {
    type: String,
    required: true,
  },
  tipo: {
    type: String,
    enum: ["atencion_proxima", "aumento_espera", "info"],
    required: true,
  },
  mensaje: {
    type: String,
    required: true,
  },
  leida: {
    type: Boolean,
    default: false,
  },
  fechaEnvio: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Notificacion", notificacionSchema);