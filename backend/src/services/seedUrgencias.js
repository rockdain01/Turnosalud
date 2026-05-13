const mongoose = require("mongoose");
require("dotenv").config();

const Urgencia = require("../models/Urgencia");
const PacienteCola = require("../models/PacienteCola");

const urgencias = require("../data/urgenciasRM");

function generarCodigoAcceso() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Urgencia.deleteMany({});
    await PacienteCola.deleteMany({});

    const urgenciasCreadas = await Urgencia.insertMany(urgencias);

    const pacientesParaCrear = [];

    urgenciasCreadas.forEach((urgencia) => {
      const cantidadPacientes =
        urgencia.estadoActual.pacientesEnEspera;

      for (let i = 0; i < cantidadPacientes; i++) {
        pacientesParaCrear.push({
          urgenciaId: urgencia._id,
          codigoAcceso: generarCodigoAcceso(),
          triage: 3,
          tiempoEstimado:
            urgencia.estadoActual.tiempoEstimado,
          estado: "en_espera",
          ultimaActualizacion: new Date(),
        });
      }
    });

    await PacienteCola.insertMany(pacientesParaCrear);

    console.log("Urgencias simuladas insertadas");
    console.log(
      `Pacientes simulados insertados: ${pacientesParaCrear.length}`
    );

    process.exit(0);
  } catch (error) {
    console.error("Error haciendo seed:", error);
    process.exit(1);
  }
}

seed();