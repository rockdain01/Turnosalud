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
      enum: ["paciente", "personal_medico", "jefe_turno", "admin_hospital", "admin_sistema"],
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
usuarioSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Hash si se actualiza el password con findOneAndUpdate
usuarioSchema.pre("findOneAndUpdate", async function () {
  const update = this.getUpdate();
  const plainPassword = update.password || (update.$set && update.$set.password);
  if (plainPassword) {
    const hashed = await bcrypt.hash(plainPassword, 10);
    if (update.$set && update.$set.password) {
      update.$set.password = hashed;
    } else {
      update.password = hashed;
    }
  }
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