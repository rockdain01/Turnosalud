const mongoose = require("mongoose");
require("dotenv").config();

const Urgencia = require("../models/Urgencia");
const urgencias = require("../data/urgenciasRM");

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