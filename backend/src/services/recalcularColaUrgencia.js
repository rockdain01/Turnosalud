const PacienteCola = require("../models/PacienteCola");

async function recalcularColaUrgencia(urgenciaId, personalDisponible = 1) {
  const pacientesActivos = await PacienteCola.find({
    urgenciaId,
    estado: { $in: ["en_espera", "proximo"] },
  });

  const pacientesOrdenados = pacientesActivos.sort((a, b) => {
    if (a.triage !== b.triage) {
      return a.triage - b.triage;
    }

    return new Date(a.horaIngreso) - new Date(b.horaIngreso);
  });

  const minutosBasePorPaciente = 8;

  for (let i = 0; i < pacientesOrdenados.length; i++) {
    const paciente = pacientesOrdenados[i];

    const posicion = i + 1;

    const nuevoTiempo = Math.ceil(
      (posicion * minutosBasePorPaciente) / personalDisponible
    );

    paciente.tiempoEstimado = nuevoTiempo;
    paciente.estado = nuevoTiempo <= 15 ? "proximo" : "en_espera";
    paciente.ultimaActualizacion = new Date();

    await paciente.save();
  }

  return pacientesOrdenados;
}

module.exports = recalcularColaUrgencia;