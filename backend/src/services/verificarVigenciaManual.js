const Urgencia = require('../models/Urgencia');
const PacienteCola = require('../models/PacienteCola');
const calcularEstadoUrgencia = require('./calcularEstadoUrgencia');

async function verificarVigenciaManual() {
  const ahora = new Date();
  const urgenciasVencidas = await Urgencia.find({
    'estadoActual.modoManual': true,
    'estadoActual.vencimientoEstadoManual': { $lte: ahora }
  });

  for (const urgencia of urgenciasVencidas) {
    const pacientesEnEspera = await PacienteCola.countDocuments({
      urgenciaId: urgencia._id,
      estado: { $in: ['en_espera', 'proximo'] }
    });

    const estadoCalculado = calcularEstadoUrgencia(pacientesEnEspera, urgencia.capacidadBase);

    urgencia.estadoActual.nivelColapso = estadoCalculado.nivelColapso;
    urgencia.estadoActual.pacientesEnEspera = estadoCalculado.pacientesEnEspera;
    urgencia.estadoActual.tiempoEstimado = estadoCalculado.tiempoEstimado;
    urgencia.estadoActual.modoManual = false;
    urgencia.estadoActual.vencimientoEstadoManual = null;
    urgencia.estadoActual.ultimaActualizacion = new Date();
    await urgencia.save();
  }
}

module.exports = verificarVigenciaManual;
