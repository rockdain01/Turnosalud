const mongoose = require('mongoose');
const Urgencia = require('../models/Urgencia');
const AuditoriaLog = require('../models/AuditoriaLog');

// HU-18: Obtener panel de la red (promedios vs mi hospital)
exports.obtenerPanelRed = async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const miUrgencia = await Urgencia.findById(hospitalId);
        if (!miUrgencia) return res.status(404).json({ error: 'Hospital no encontrado' });

        // Calculamos el promedio de todas las urgencias de la BD
        const promediosRed = await Urgencia.aggregate([
            {
                $group: {
                    _id: null,
                    promedioPacientes: { $avg: "$estadoActual.pacientesEnEspera" },
                    promedioTiempo: { $avg: "$estadoActual.tiempoEstimado" },
                    // Cálculo de ocupación (pacientes / capacidadBase)
                    promedioOcupacion: { $avg: { $divide: ["$estadoActual.pacientesEnEspera", "$capacidadBase"] } }
                }
            }
        ]);

        const totalUrgencias = await Urgencia.countDocuments();
        const red = promediosRed[0] || {};

        res.status(200).json({
            urgencia: {
                id: miUrgencia._id,
                nombre: miUrgencia.nombre,
                estadoActual: miUrgencia.estadoActual
            },
            metricas: {
                pacientesEnEspera: miUrgencia.estadoActual.pacientesEnEspera,
                tiempoPromedioEspera: miUrgencia.estadoActual.tiempoEstimado,
                nivelOcupacion: miUrgencia.estadoActual.pacientesEnEspera / miUrgencia.capacidadBase
            },
            promedioRed: {
                pacientesEnEspera: red.promedioPacientes || 0,
                tiempoPromedioEspera: red.promedioTiempo || 0,
                nivelOcupacion: red.promedioOcupacion || 0
            },
            totalUrgenciasRed: totalUrgencias,
            ultimaActualizacion: new Date()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// HU-19: Actualizar el estado de capacidad de forma manual
exports.actualizarCapacidadManual = async (req, res) => {
    try {
        const { id } = req.params;
        const { nuevoEstado, vigenciaMinutos } = req.body;

        const urgencia = await Urgencia.findById(id);
        if (!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        const estadoAnterior = urgencia.estadoActual.nivelColapso;
        const minVigencia = vigenciaMinutos || 60; // Por defecto 1 hora

        const fechaVencimiento = new Date();
        fechaVencimiento.setMinutes(fechaVencimiento.getMinutes() + minVigencia);

        // Actualizamos estado actual y activamos flag
        urgencia.estadoActual.nivelColapso = nuevoEstado;
        urgencia.estadoActual.modoManual = true;
        urgencia.estadoActual.vencimientoEstadoManual = fechaVencimiento;
        await urgencia.save();

        // Registramos en AuditoríaLog
        await AuditoriaLog.create({
            codigoAcceso: 'MANUAL', // Valor dummy por si schema lo requiere strict
            accion: 'actualizacion_capacidad_manual',
            detalle: `De ${estadoAnterior} a ${nuevoEstado} (Vigencia: ${minVigencia} min)`,
            realizadoPor: req.usuario ? req.usuario.rol : 'admin_hospital',
            urgenciaId: id
        });

        res.status(200).json({ 
            mensaje: 'Estado actualizado manualmente', 
            estadoActual: urgencia.estadoActual,
            vigenciaHasta: fechaVencimiento
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};