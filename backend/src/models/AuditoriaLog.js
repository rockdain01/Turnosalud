const mongoose = require("mongoose");

// HU-16: Logs de auditoría anonimizados — solo codigoAcceso, sin nombre ni RUT
const auditoriaLogSchema = new mongoose.Schema(
  {
    codigoAcceso: {
      type: String,
      required: true,
    },
    accion: {
      type: String,
      required: true,
      // Ejemplos: "ingreso_cola", "actualizacion_tiempo", "atendido", "cancelado", "aumento_espera"
    },
    urgenciaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Urgencia",
      default: null,
    },
    detalle: {
      type: String,
      default: "",
    },
    realizadoPor: {
      // Rol del usuario que ejecutó la acción (no su nombre)
      type: String,
      enum: ["sistema", "personal_medico", "jefe_turno", "admin_hospital", "admin_sistema", "paciente"],
      default: "sistema",
    },
    ip: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para búsqueda rápida por código de acceso
auditoriaLogSchema.index({ codigoAcceso: 1 });
auditoriaLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("AuditoriaLog", auditoriaLogSchema);