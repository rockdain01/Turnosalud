const mongoose = require("mongoose");

const pacienteColaSchema = new mongoose.Schema({
  urgenciaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Urgencia",
    required: true,
  },
  codigoAcceso: {
    type: String,
    required: true,
    unique: true,
  },
  triage: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  horaIngreso: {
    type: Date,
    default: Date.now,
  },
  tiempoEstimado: {
    type: Number,
    required: true,
  },
  estado: {
    type: String,
    enum: ["en_espera", "proximo", "atendido", "cancelado"],
    default: "en_espera",
  },
  ultimaActualizacion: {
    type: Date,
    default: Date.now,
  },
  pushToken: {
    type: String,
    default: null,
  },
});

module.exports = mongoose.model("PacienteCola", pacienteColaSchema);