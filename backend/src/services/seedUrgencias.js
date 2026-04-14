const mongoose = require("mongoose");
require("dotenv").config();

const Urgencia = require("../models/Urgencia");

const urgencias = [
  {
    nombre: "Hospital Clínico Sur",
    direccion: "Av. Matta 1200",
    comuna: "Santiago",
    ubicacion: { lat: -33.456, lng: -70.648 },
    capacidadBase: 50,
    estadoActual: {
      nivelColapso: "disponible",
      pacientesEnEspera: 8,
      personalDisponible: 6,
      tiempoEstimado: 15,
      ultimaActualizacion: new Date(),
    },
  },
  {
    nombre: "Urgencia Central Norte",
    direccion: "Independencia 560",
    comuna: "Independencia",
    ubicacion: { lat: -33.417, lng: -70.653 },
    capacidadBase: 40,
    estadoActual: {
      nivelColapso: "saturada",
      pacientesEnEspera: 22,
      personalDisponible: 4,
      tiempoEstimado: 40,
      ultimaActualizacion: new Date(),
    },
  },
  {
    nombre: "Clínica Metropolitana",
    direccion: "Providencia 2330",
    comuna: "Providencia",
    ubicacion: { lat: -33.432, lng: -70.61 },
    capacidadBase: 35,
    estadoActual: {
      nivelColapso: "colapsada",
      pacientesEnEspera: 35,
      personalDisponible: 3,
      tiempoEstimado: 75,
      ultimaActualizacion: new Date(),
    },
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Urgencia.deleteMany({});
    await Urgencia.insertMany(urgencias);
    console.log("Urgencias simuladas insertadas");
    process.exit(0);
  } catch (error) {
    console.error("Error haciendo seed:", error);
    process.exit(1);
  }
}

seed();