function generarEstado(nivel) {
  if (nivel === "disponible") {
    return {
      nivelColapso: "disponible",
      pacientesEnEspera: 6,
      personalDisponible: 7,
      tiempoEstimado: 15,
      ultimaActualizacion: new Date(),
    };
  }

  if (nivel === "saturada") {
    return {
      nivelColapso: "saturada",
      pacientesEnEspera: 22,
      personalDisponible: 4,
      tiempoEstimado: 45,
      ultimaActualizacion: new Date(),
    };
  }

  return {
    nivelColapso: "colapsada",
    pacientesEnEspera: 38,
    personalDisponible: 2,
    tiempoEstimado: 85,
    ultimaActualizacion: new Date(),
  };
}

const urgenciasRM = [
  {
    nombre: "Hospital Clínico Sur",
    direccion: "Av. Matta 1200",
    comuna: "Santiago",
    ubicacion: { lat: -33.456, lng: -70.648 },
    capacidadBase: 50,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Urgencia Central Norte",
    direccion: "Independencia 560",
    comuna: "Independencia",
    ubicacion: { lat: -33.417, lng: -70.653 },
    capacidadBase: 40,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Clínica Metropolitana",
    direccion: "Providencia 2330",
    comuna: "Providencia",
    ubicacion: { lat: -33.432, lng: -70.61 },
    capacidadBase: 35,
    estadoActual: generarEstado("colapsada"),
  },
  {
    nombre: "Hospital San José",
    direccion: "San José 1196",
    comuna: "Independencia",
    ubicacion: { lat: -33.413, lng: -70.653 },
    capacidadBase: 55,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Hospital Barros Luco Trudeau",
    direccion: "Gran Avenida 3204",
    comuna: "San Miguel",
    ubicacion: { lat: -33.492, lng: -70.649 },
    capacidadBase: 70,
    estadoActual: generarEstado("colapsada"),
  },
  {
    nombre: "Hospital El Salvador",
    direccion: "Av. Salvador 364",
    comuna: "Providencia",
    ubicacion: { lat: -33.436, lng: -70.626 },
    capacidadBase: 60,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Hospital Sótero del Río",
    direccion: "Av. Concha y Toro 3459",
    comuna: "Puente Alto",
    ubicacion: { lat: -33.576, lng: -70.579 },
    capacidadBase: 75,
    estadoActual: generarEstado("colapsada"),
  },
  {
    nombre: "Hospital San Borja Arriarán",
    direccion: "Av. Santa Rosa 1234",
    comuna: "Santiago",
    ubicacion: { lat: -33.454, lng: -70.641 },
    capacidadBase: 55,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Hospital Félix Bulnes",
    direccion: "Av. Mapocho 7432",
    comuna: "Cerro Navia",
    ubicacion: { lat: -33.428, lng: -70.735 },
    capacidadBase: 65,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Hospital Padre Hurtado",
    direccion: "Esperanza 2150",
    comuna: "San Ramón",
    ubicacion: { lat: -33.535, lng: -70.642 },
    capacidadBase: 50,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Clínica Santa María",
    direccion: "Av. Santa María 0500",
    comuna: "Providencia",
    ubicacion: { lat: -33.423, lng: -70.625 },
    capacidadBase: 45,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Clínica Alemana",
    direccion: "Av. Vitacura 5951",
    comuna: "Vitacura",
    ubicacion: { lat: -33.386, lng: -70.572 },
    capacidadBase: 45,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Clínica Las Condes",
    direccion: "Estoril 450",
    comuna: "Las Condes",
    ubicacion: { lat: -33.391, lng: -70.536 },
    capacidadBase: 50,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Hospital La Florida",
    direccion: "Froilán Roa 6542",
    comuna: "La Florida",
    ubicacion: { lat: -33.523, lng: -70.599 },
    capacidadBase: 60,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Hospital de Maipú",
    direccion: "Camino a Rinconada 1201",
    comuna: "Maipú",
    ubicacion: { lat: -33.511, lng: -70.784 },
    capacidadBase: 60,
    estadoActual: generarEstado("colapsada"),
  },
  {
    nombre: "Hospital San Juan de Dios",
    direccion: "Huérfanos 3255",
    comuna: "Santiago",
    ubicacion: { lat: -33.443, lng: -70.681 },
    capacidadBase: 55,
    estadoActual: generarEstado("saturada"),
  },
  {
    nombre: "Clínica Dávila",
    direccion: "Av. Recoleta 464",
    comuna: "Recoleta",
    ubicacion: { lat: -33.421, lng: -70.648 },
    capacidadBase: 45,
    estadoActual: generarEstado("disponible"),
  },
  {
    nombre: "Hospital Parroquial de San Bernardo",
    direccion: "O'Higgins 04",
    comuna: "San Bernardo",
    ubicacion: { lat: -33.592, lng: -70.706 },
    capacidadBase: 40,
    estadoActual: generarEstado("saturada"),
  },
];

module.exports = urgenciasRM;