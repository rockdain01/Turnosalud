/**
 * Genera pacientes históricos distribuidos en los últimos 30 días.
 * Uso: node src/scripts/seed-reportes.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const PacienteCola = require('../models/PacienteCola');
const Urgencia = require('../models/Urgencia');

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Pacientes por hora según franja (simula curva de demanda real)
function pacientesPorHora(hora) {
  if (hora >= 8 && hora < 14)  return randomInt(3, 8);   // mañana — alta demanda
  if (hora >= 14 && hora < 20) return randomInt(2, 6);   // tarde — media
  if (hora >= 20 || hora < 8)  return randomInt(0, 3);   // noche — baja
  return 1;
}

function generarCodigo() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const urgencias = await Urgencia.find();
  if (urgencias.length === 0) {
    console.error('No hay urgencias. Corre seedUrgencias.js primero.');
    process.exit(1);
  }

  const DIAS = 30;
  const pacientes = [];
  const ahora = new Date();

  for (let dia = DIAS; dia >= 1; dia--) {
    const fecha = new Date(ahora);
    fecha.setDate(fecha.getDate() - dia);

    for (const urgencia of urgencias) {
      for (let hora = 0; hora < 24; hora++) {
        const cantidad = pacientesPorHora(hora);
        for (let i = 0; i < cantidad; i++) {
          const minuto = randomInt(0, 59);
          const horaIngreso = new Date(fecha);
          horaIngreso.setHours(hora, minuto, randomInt(0, 59), 0);

          const triage = randomInt(1, 5);
          const tiempoBase = [5, 10, 20, 35, 50][triage - 1];

          pacientes.push({
            urgenciaId: urgencia._id,
            codigoAcceso: generarCodigo(),
            triage,
            horaIngreso,
            tiempoEstimado: tiempoBase + randomInt(-5, 15),
            estado: 'atendido',
            ultimaActualizacion: horaIngreso,
          });
        }
      }
    }
  }

  await PacienteCola.insertMany(pacientes, { ordered: false });
  console.log(`Insertados ${pacientes.length} pacientes históricos (${DIAS} días, ${urgencias.length} urgencias).`);
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
