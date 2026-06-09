const express = require("express");
const router = express.Router();

// GET /privacidad
// HU-16: Endpoint público que devuelve la política de privacidad del sistema
router.get("/", (req, res) => {
  res.json({
    titulo: "Política de Privacidad y Protección de Datos — TurnoSalud",
    version: "1.0",
    fechaVigencia: "2025-01-01",
    leyAplicable: "Ley 19.628 de Protección de Datos Personales (Chile)",
    secciones: [
      {
        titulo: "1. Datos recopilados",
        contenido:
          "TurnoSalud recopila únicamente los datos mínimos necesarios para gestionar la cola de atención. No se solicita nombre, RUT ni ningún dato identificable del paciente. El sistema asigna un código de acceso anónimo generado automáticamente.",
      },
      {
        titulo: "2. Uso de los datos",
        contenido:
          "Los datos recopilados (triage, tiempo estimado, estado de atención) se utilizan exclusivamente para gestionar el orden de atención en urgencias. No son compartidos con terceros ni utilizados con fines comerciales.",
      },
      {
        titulo: "3. Anonimización de reportes",
        contenido:
          "Todos los reportes históricos e informes del sistema se generan de forma anonimizada. Los registros de auditoría identifican acciones únicamente por número de ficha (código de acceso), no por nombre ni RUT del paciente.",
      },
      {
        titulo: "4. Retención de datos",
        contenido:
          "Los datos de pacientes atendidos se mantienen disponibles en el sistema por un período máximo de 30 días, según lo establecido por los criterios operacionales del sistema.",
      },
      {
        titulo: "5. Seguridad",
        contenido:
          "El sistema implementa control de acceso basado en roles. Solo el personal autorizado con credenciales válidas puede acceder a información operacional. Los intentos de acceso no autorizado quedan registrados en el sistema de auditoría.",
      },
      {
        titulo: "6. Derechos del paciente",
        contenido:
          "Dado que el sistema no almacena datos identificables, no es posible asociar una consulta a una persona específica. Esto garantiza la privacidad del paciente por diseño (privacy by design).",
      },
      {
        titulo: "7. Contacto",
        contenido:
          "Para consultas relacionadas con el tratamiento de datos, contactar al administrador del sistema a través del panel de administración de TurnoSalud.",
      },
    ],
  });
});

module.exports = router;