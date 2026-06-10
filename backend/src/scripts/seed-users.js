/**
 * Crea un usuario de prueba por cada rol.
 * Uso: node src/scripts/seed-users.js
 * Requiere que ya exista al menos una urgencia (corre /demo/reset primero).
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Usuario = require('../models/Usuario');
const Urgencia = require('../models/Urgencia');

const USUARIOS = [
  {
    nombre: 'Admin Sistema',
    email: 'admin.sistema@turnosalud.cl',
    password: 'Admin123!',
    rol: 'admin_sistema',
    urgenciaAsignada: null,
  },
  {
    nombre: 'Admin Hospital',
    email: 'admin.hospital@turnosalud.cl',
    password: 'Admin123!',
    rol: 'admin_hospital',
    urgenciaAsignada: 'PRIMERA',
  },
  {
    nombre: 'Jefe de Turno',
    email: 'jefe.turno@turnosalud.cl',
    password: 'Admin123!',
    rol: 'jefe_turno',
    urgenciaAsignada: 'PRIMERA',
  },
  {
    nombre: 'Personal Médico',
    email: 'personal.medico@turnosalud.cl',
    password: 'Admin123!',
    rol: 'personal_medico',
    urgenciaAsignada: 'PRIMERA',
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const urgencia = await Urgencia.findOne();
  if (!urgencia) {
    console.error('No hay urgencias en la DB. Corre POST /demo/reset primero.');
    process.exit(1);
  }

  console.log(`Urgencia asignada a roles restringidos: ${urgencia.nombre} (${urgencia._id})\n`);

  for (const data of USUARIOS) {
    const emailExistente = await Usuario.findOne({ email: data.email });
    if (emailExistente) {
      console.log(`SKIP  ${data.rol.padEnd(20)} ${data.email} (ya existe)`);
      continue;
    }

    const uid = data.urgenciaAsignada === 'PRIMERA' ? urgencia._id : null;
    const usuario = new Usuario({ ...data, urgenciaAsignada: uid });
    await usuario.save(); // dispara el hash de password
    console.log(`OK    ${data.rol.padEnd(20)} ${data.email}  pwd: ${data.password}`);
  }

  console.log('\nListo. Credenciales para login:');
  console.log('─'.repeat(60));
  for (const u of USUARIOS) {
    console.log(`${u.rol.padEnd(20)} ${u.email}  /  ${u.password}`);
  }

  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
