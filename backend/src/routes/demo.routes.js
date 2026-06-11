const express = require("express");
const router = express.Router();

const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");
const Notificacion = require("../models/Notificacion");
const Usuario = require("../models/Usuario");
const urgenciasData = require("../data/urgenciasRM");

function generarCodigo() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pacientesPorHora(hora) {
  if (hora >= 8 && hora < 14)  return randomInt(3, 8);
  if (hora >= 14 && hora < 20) return randomInt(2, 6);
  return randomInt(0, 3);
}

const USUARIOS_DEMO = [
  { nombre: "Admin Sistema",  email: "admin.sistema@turnosalud.cl",  password: "Admin123!", rol: "admin_sistema",  urgenciaAsignada: null },
  { nombre: "Admin Hospital", email: "admin.hospital@turnosalud.cl", password: "Admin123!", rol: "admin_hospital", urgenciaAsignada: "PRIMERA" },
  { nombre: "Jefe de Turno",  email: "jefe.turno@turnosalud.cl",     password: "Admin123!", rol: "jefe_turno",     urgenciaAsignada: "PRIMERA" },
  { nombre: "Personal Médico",email: "personal.medico@turnosalud.cl",password: "Admin123!", rol: "personal_medico",urgenciaAsignada: "PRIMERA" },
];

router.post("/reset", async (req, res) => {
  try {
    // 1. Limpiar colecciones
    await Promise.all([
      Urgencia.deleteMany({}),
      PacienteCola.deleteMany({}),
      Notificacion.deleteMany({}),
    ]);

    // 2. Urgencias + pacientes activos
    const urgenciasCreadas = await Urgencia.insertMany(urgenciasData);

    const pacientesActivos = [];
    urgenciasCreadas.forEach((u) => {
      for (let i = 0; i < u.estadoActual.pacientesEnEspera; i++) {
        pacientesActivos.push({
          urgenciaId: u._id,
          codigoAcceso: generarCodigo(),
          triage: 3,
          tiempoEstimado: u.estadoActual.tiempoEstimado,
          estado: "en_espera",
          ultimaActualizacion: new Date(),
        });
      }
    });
    await PacienteCola.insertMany(pacientesActivos);

    // 3. Usuarios demo (recrear si existen)
    const emailsDemo = USUARIOS_DEMO.map((u) => u.email);
    await Usuario.deleteMany({ email: { $in: emailsDemo } });

    const primeraUrgencia = urgenciasCreadas[0];
    for (const data of USUARIOS_DEMO) {
      const uid = data.urgenciaAsignada === "PRIMERA" ? primeraUrgencia._id : null;
      await new Usuario({ ...data, urgenciaAsignada: uid }).save();
    }

    // 4. Historial 30 días para reportes
    const pacientesHistorico = [];
    const ahora = new Date();

    for (let dia = 30; dia >= 1; dia--) {
      const fecha = new Date(ahora);
      fecha.setDate(fecha.getDate() - dia);

      for (const urgencia of urgenciasCreadas) {
        for (let hora = 0; hora < 24; hora++) {
          const cantidad = pacientesPorHora(hora);
          for (let i = 0; i < cantidad; i++) {
            const horaIngreso = new Date(fecha);
            horaIngreso.setHours(hora, randomInt(0, 59), randomInt(0, 59), 0);
            const triage = randomInt(1, 5);
            const tiempoBase = [5, 10, 20, 35, 50][triage - 1];
            pacientesHistorico.push({
              urgenciaId: urgencia._id,
              codigoAcceso: generarCodigo(),
              triage,
              horaIngreso,
              tiempoEstimado: tiempoBase + randomInt(-5, 15),
              estado: "atendido",
              ultimaActualizacion: horaIngreso,
            });
          }
        }
      }
    }
    await PacienteCola.insertMany(pacientesHistorico, { ordered: false });

    res.json({
      mensaje: "Demo reiniciada correctamente",
      urgenciasCreadas: urgenciasCreadas.length,
      pacientesActivos: pacientesActivos.length,
      pacientesHistorico: pacientesHistorico.length,
      usuariosDemo: USUARIOS_DEMO.length,
    });
  } catch (error) {
    console.error("Error reiniciando demo:", error);
    res.status(500).json({ error: "Error reiniciando demo" });
  }
});

module.exports = router;