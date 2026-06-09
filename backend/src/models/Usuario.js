const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    rol: {
      type: String,
      enum: ["paciente", "personal_medico", "jefe_turno", "admin_hospital"],
      required: true,
    },
    activo: {
      type: Boolean,
      default: true,
    },
    urgenciaAsignada: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Urgencia",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Hash de password antes de guardar
usuarioSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Hash si se actualiza el password con findOneAndUpdate
usuarioSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (update.password) {
    update.password = await bcrypt.hash(update.password, 10);
  }
  next();
});

// Método para comparar password
usuarioSchema.methods.compararPassword = async function (passwordIngresado) {
  return bcrypt.compare(passwordIngresado, this.password);
};

// No devolver password en las respuestas JSON
usuarioSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("Usuario", usuarioSchema);