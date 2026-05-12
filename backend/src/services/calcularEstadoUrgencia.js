function calcularEstadoUrgencia(pacientesEnEspera, capacidadBase) {
  let nivelColapso = "disponible";
  let tiempoEstimado = 15;
  let personalDisponible = 7;

  if (pacientesEnEspera >= capacidadBase * 0.7) {
    nivelColapso = "colapsada";
    tiempoEstimado = 85;
    personalDisponible = 2;
  } else if (pacientesEnEspera >= capacidadBase * 0.4) {
    nivelColapso = "saturada";
    tiempoEstimado = 45;
    personalDisponible = 4;
  }

  return {
    nivelColapso,
    pacientesEnEspera,
    personalDisponible,
    tiempoEstimado,
    ultimaActualizacion: new Date(),
  };
}

module.exports = calcularEstadoUrgencia;