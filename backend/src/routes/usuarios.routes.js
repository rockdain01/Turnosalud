const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs"); // ✅ CAMBIO 1: import al inicio del archivo, no dentro del handler
const Usuario = require("../models/Usuario");
const AuditoriaLog = require("../models/AuditoriaLog");
const { verificarToken, requireRolJWT } = require("../middlewares/authJWT");


// ─── LOGIN ────────────────────────────────────────────────────────────────────

// POST /usuarios/login
router.post("/login", async (req, res) => {
  try {
    console.log("========== LOGIN ==========");
    console.log("Body recibido:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      console.log("Faltan email o password");
      return res.status(400).json({
        error: "Email y password son requeridos."
      });
    }

    const usuario = await Usuario.findOne({
      email,
      activo: true
    }).select("+password");

    console.log("Usuario encontrado:", usuario);

    if (!usuario) {
      console.log("Usuario no encontrado");
      return res.status(401).json({
        error: "Credenciales inválidas."
      });
    }

    console.log("Password almacenada:", usuario.password);

    const passwordValido = await bcrypt.compare(
      password,
      usuario.password
    );

    console.log("Password válida:", passwordValido);

    if (!passwordValido) {
      console.log("Password incorrecta");
      return res.status(401).json({
        error: "Credenciales inválidas."
      });
    }

    console.log("JWT_SECRET:", process.env.JWT_SECRET);

    const token = jwt.sign(
      {
        id: usuario._id,
        rol: usuario.rol,
        email: usuario.email,
        urgenciaAsignada: usuario.urgenciaAsignada ?? null,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    console.log("Token generado:", token);

    const respuesta = {
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        urgenciaAsignada: usuario.urgenciaAsignada ?? null,
      },
    };

    console.log("Respuesta enviada:", respuesta);

    return res.json(respuesta);

  } catch (err) {
    console.error("ERROR LOGIN:");
    console.error(err);

    return res.status(500).json({
      error: "Error al iniciar sesión.",
      detalle: err.message
    });
  }
});

// ─── PERFIL PROPIO ────────────────────────────────────────────────────────────
// Nota: estas rutas van antes de "/:id" para que "me" no sea interpretado como un ID.

// GET /usuarios/me — ver mi propio perfil
router.get("/me", verificarToken, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id)
      .select("-password")
      .populate("urgenciaAsignada", "nombre comuna");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });
    res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener el perfil." });
  }
});

// PUT /usuarios/me/password — cambiar mi propia contraseña
router.put("/me/password", verificarToken, async (req, res) => {
  try {
    const { passwordActual, passwordNueva } = req.body;

    if (!passwordActual || !passwordNueva) {
      return res.status(400).json({ error: "Debes enviar la contraseña actual y la nueva." });
    }
    if (passwordNueva.length < 6) {
      return res.status(400).json({ error: "La nueva contraseña debe tener al menos 6 caracteres." });
    }

    const usuario = await Usuario.findById(req.usuario.id).select("+password");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });

    const passwordValido = await usuario.compararPassword(passwordActual);
    if (!passwordValido) {
      return res.status(401).json({ error: "La contraseña actual es incorrecta." });
    }

    usuario.password = passwordNueva;
    await usuario.save();

    await AuditoriaLog.create({
      codigoAcceso: usuario._id.toString(),
      accion: "cambio_password",
      detalle: "El usuario cambió su propia contraseña",
      realizadoPor: usuario.rol,
    });

    res.json({ mensaje: "Contraseña actualizada correctamente." });
  } catch (err) {
    res.status(500).json({ error: "Error al cambiar la contraseña." });
  }
});

// ─── CRUD DE USUARIOS ────────────────────────────────────────────────────────

function esDeHospital(req, usuario) {
  if (req.usuario.rol === "admin_sistema") return true;
  if (usuario.rol === "admin_sistema") return false;
  const miUrgencia = req.usuario.urgenciaAsignada?.toString();
  const suUrgencia = usuario.urgenciaAsignada?.toString();
  return Boolean(miUrgencia && miUrgencia === suUrgencia);
}

// GET /usuarios — listar
router.get("/", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const filtro = req.usuario.rol === "admin_hospital"
      ? { urgenciaAsignada: req.usuario.urgenciaAsignada, rol: { $ne: "admin_sistema" } }
      : {};
    const usuarios = await Usuario.find(filtro)
      .select("-password")
      .populate("urgenciaAsignada", "nombre comuna");
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener usuarios." });
  }
});

// GET /usuarios/:id
router.get("/:id", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id)
      .select("-password")
      .populate("urgenciaAsignada", "nombre comuna");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });
    if (!esDeHospital(req, usuario)) return res.status(403).json({ error: "Sin acceso a este usuario." });
    res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener usuario." });
  }
});

// POST /usuarios — crear usuario
router.post("/", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    let { urgenciaAsignada } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ error: "Nombre, email, password y rol son requeridos." });
    }

    if (req.usuario.rol === "admin_hospital") {
      if (rol === "admin_sistema") {
        return res.status(403).json({ error: "No puedes crear usuarios con rol admin_sistema." });
      }
      urgenciaAsignada = req.usuario.urgenciaAsignada;
    }

    const existente = await Usuario.findOne({ email });
    if (existente) {
      return res.status(409).json({ error: "Ya existe un usuario con ese email." });
    }

    const nuevo = new Usuario({ nombre, email, password, rol, urgenciaAsignada: urgenciaAsignada || null });
    await nuevo.save();

    await AuditoriaLog.create({
      codigoAcceso: "ADMIN",
      accion: "creacion_usuario",
      detalle: `Rol asignado: ${rol}`,
      realizadoPor: req.usuario.rol,
      ip: req.ip,
    });

    res.status(201).json({ mensaje: "Usuario creado correctamente.", usuario: nuevo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al crear usuario." });
  }
});

// PUT /usuarios/:id — editar usuario
router.put("/:id", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const objetivo = await Usuario.findById(req.params.id);
    if (!objetivo) return res.status(404).json({ error: "Usuario no encontrado." });
    if (!esDeHospital(req, objetivo)) return res.status(403).json({ error: "Sin acceso a este usuario." });

    const { nombre, email, password, rol, activo, urgenciaAsignada } = req.body;
    const actualizacion = { nombre, email, rol, activo };

    if (req.usuario.rol === "admin_hospital") {
      if (rol === "admin_sistema") return res.status(403).json({ error: "No puedes asignar rol admin_sistema." });
      actualizacion.urgenciaAsignada = req.usuario.urgenciaAsignada;
    } else {
      actualizacion.urgenciaAsignada = urgenciaAsignada;
    }

    if (password) actualizacion.password = password;

    const usuario = await Usuario.findByIdAndUpdate(req.params.id, actualizacion, {
      new: true, runValidators: true,
    }).select("-password");

    await AuditoriaLog.create({
      codigoAcceso: "ADMIN",
      accion: "edicion_usuario",
      detalle: `Usuario actualizado. Rol: ${rol}`,
      realizadoPor: req.usuario.rol,
      ip: req.ip,
    });

    res.json({ mensaje: "Usuario actualizado.", usuario });
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar usuario." });
  }
});

// DELETE /usuarios/:id — desactivar (soft delete)
router.delete("/:id", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const objetivo = await Usuario.findById(req.params.id);
    if (!objetivo) return res.status(404).json({ error: "Usuario no encontrado." });
    if (!esDeHospital(req, objetivo)) return res.status(403).json({ error: "Sin acceso a este usuario." });

    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id, { activo: false }, { new: true }
    ).select("-password");

    await AuditoriaLog.create({
      codigoAcceso: "ADMIN",
      accion: "desactivacion_usuario",
      detalle: `Usuario desactivado`,
      realizadoPor: req.usuario.rol,
      ip: req.ip,
    });

    res.json({ mensaje: "Usuario desactivado correctamente.", usuario });
  } catch (err) {
    res.status(500).json({ error: "Error al desactivar usuario." });
  }
});

// DELETE /usuarios/:id/permanente — borrado permanente
router.delete("/:id/permanente", verificarToken, requireRolJWT("admin_sistema", "admin_hospital"), async (req, res) => {
  try {
    const objetivo = await Usuario.findById(req.params.id);
    if (!objetivo) return res.status(404).json({ error: "Usuario no encontrado." });
    if (!esDeHospital(req, objetivo)) return res.status(403).json({ error: "Sin acceso a este usuario." });

    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });

    await AuditoriaLog.create({
      codigoAcceso: "ADMIN",
      accion: "eliminacion_usuario",
      detalle: `Usuario eliminado permanentemente: ${usuario.email}`,
      realizadoPor: req.usuario.rol,
      ip: req.ip,
    });

    res.json({ mensaje: "Usuario eliminado permanentemente." });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar usuario." });
  }
});

// ─── LOGS DE AUDITORÍA ────────────────────────────────────────────────────────

// GET /usuarios/auditoria/logs — ver todos los logs (solo admin)
router.get("/auditoria/logs", verificarToken, requireRolJWT("admin_sistema"), async (req, res) => {
  try {
    const { desde, hasta, accion } = req.query;
    const filtro = {};
    if (accion) filtro.accion = accion;
    if (desde || hasta) {
      filtro.createdAt = {};
      if (desde) filtro.createdAt.$gte = new Date(desde);
      if (hasta) filtro.createdAt.$lte = new Date(hasta);
    }

    const logs = await AuditoriaLog.find(filtro)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("urgenciaId", "nombre comuna");

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener logs." });
  }
});

module.exports = router;