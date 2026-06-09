const mongoose = require("mongoose");

const urgenciaSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
  },
  direccion: {
    type: String,
    required: true,
  },
  comuna: {
    type: String,
    required: true,
  },
  ubicacion: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  capacidadBase: {
    type: Number,
    required: true,
  },
  estadoActual: {
    nivelColapso: {
      type: String,
      enum: ["disponible", "saturada", "colapsada", "sin_informacion"],
      required: true,
    },
    pacientesEnEspera: {
      type: Number,
      required: true,
    },
    personalDisponible: {
      type: Number,
      required: true,
    },
    tiempoEstimado: {
      type: Number,
      required: true,
    },
    ultimaActualizacion: {
      type: Date,
      required: true,
    },
    // Nuevos campos para HU-19 (Estado Manual)
    modoManual: {
      type: Boolean,
      default: false,
    },
    vencimientoEstadoManual: {
      type: Date,
      default: null,
    }
  },
});

module.exports = mongoose.model("Urgencia", urgenciaSchema);