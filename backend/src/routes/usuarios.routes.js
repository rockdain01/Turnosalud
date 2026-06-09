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
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y password son requeridos." });
    }

    // ✅ CAMBIO 2: Se elimina la doble consulta a MongoDB.
    // La primera consulta con .select("+password") ya trae el password disponible,
    // por lo que la segunda consulta con .lean() era completamente redundante.
    const usuario = await Usuario.findOne({ email, activo: true }).select("+password");
    if (!usuario) {
      return res.status(401).json({ error: "Credenciales inválidas." });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      return res.status(401).json({ error: "Credenciales inválidas." });
    }

    // ✅ CAMBIO 3: Se agrega urgenciaAsignada al payload del JWT.
    // Esto permite que los middlewares de cola.routes.js puedan validar
    // el acceso por hospital sin hacer una consulta extra a la BD en cada request.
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

    // ✅ CAMBIO 4: Se agrega urgenciaAsignada en la respuesta al frontend
    // para que pueda saber a qué hospital pertenece el usuario logueado.
    res.json({
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        urgenciaAsignada: usuario.urgenciaAsignada ?? null,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al iniciar sesión." });
  }
});

// ─── CRUD DE USUARIOS (solo admin_hospital) ───────────────────────────────────

// GET /usuarios — listar todos (sin password)
router.get("/", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
  try {
    const usuarios = await Usuario.find()
      .select("-password")
      .populate("urgenciaAsignada", "nombre comuna");
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener usuarios." });
  }
});

// GET /usuarios/:id
router.get("/:id", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id)
      .select("-password")
      .populate("urgenciaAsignada", "nombre comuna");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });
    res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener usuario." });
  }
});

// POST /usuarios — crear usuario
router.post("/", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
  try {
    const { nombre, email, password, rol, urgenciaAsignada } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ error: "Nombre, email, password y rol son requeridos." });
    }

    const existente = await Usuario.findOne({ email });
    if (existente) {
      return res.status(409).json({ error: "Ya existe un usuario con ese email." });
    }

    const nuevo = new Usuario({
      nombre,
      email,
      password,
      rol,
      urgenciaAsignada: urgenciaAsignada || null,
    });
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
router.put("/:id", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
  try {
    const { nombre, email, password, rol, activo, urgenciaAsignada } = req.body;
    const actualizacion = { nombre, email, rol, activo, urgenciaAsignada };
    if (password) actualizacion.password = password;

    const usuario = await Usuario.findByIdAndUpdate(req.params.id, actualizacion, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });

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
router.delete("/:id", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    ).select("-password");

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado." });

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

// ─── LOGS DE AUDITORÍA ────────────────────────────────────────────────────────

// GET /usuarios/auditoria/logs — ver todos los logs (solo admin)
router.get("/auditoria/logs", verificarToken, requireRolJWT("admin_hospital"), async (req, res) => {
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