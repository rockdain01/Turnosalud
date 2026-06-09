const Urgencia = require('../models/Urgencia');
const AuditoriaLog = require('../models/AuditoriaLog');
const recalcularColaUrgencia = require('../services/recalcularColaUrgencia');

exports.iniciarTurno = async (req, res) => {
    try {
        const { urgenciaId, personalId, nombre, rol } = req.body;
        const adminId = req.usuario ? req.usuario.id : 'sistema';

        const urgencia = await Urgencia.findById(urgenciaId);
        if(!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        // Sumamos 1 al personal disponible
        urgencia.estadoActual.personalDisponible += 1;
        await urgencia.save();

        // Recalculamos toda la cola con el nuevo factor humano
        await recalcularColaUrgencia(urgencia._id, urgencia.estadoActual.personalDisponible);

        // Registro de auditoría
        await AuditoriaLog.create({
            codigoAcceso: personalId, // Usamos el ID del médico como referencia
            accion: 'inicio_turno_personal',
            detalle: `Profesional: ${nombre} (${rol})`,
            realizadoPor: req.usuario ? req.usuario.rol : 'admin_hospital',
            urgenciaId: urgenciaId
        });

        res.status(201).json({ 
            mensaje: 'Turno iniciado y cola recalculada',
            personalActivo: { personalId, nombre, rol, horaInicioTurno: new Date() },
            personalDisponibleTotal: urgencia.estadoActual.personalDisponible,
            estadoUrgencia: urgencia.estadoActual
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.finalizarTurno = async (req, res) => {
    try {
        const { urgenciaId, personalId } = req.body;

        const urgencia = await Urgencia.findById(urgenciaId);
        if(!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        // Restamos 1 al personal (protegiendo que no baje de 0)
        if (urgencia.estadoActual.personalDisponible > 0) {
            urgencia.estadoActual.personalDisponible -= 1;
        }
        await urgencia.save();

        // Recalculamos toda la cola (los tiempos de los pacientes subirán)
        await recalcularColaUrgencia(urgencia._id, urgencia.estadoActual.personalDisponible);

        await AuditoriaLog.create({
            codigoAcceso: personalId,
            accion: 'fin_turno_personal',
            detalle: `Finalización de turno ID: ${personalId}`,
            realizadoPor: req.usuario ? req.usuario.rol : 'admin_hospital',
            urgenciaId: urgenciaId
        });

        res.status(200).json({ 
            mensaje: 'Turno finalizado y cola recalculada',
            personalDisponibleTotal: urgencia.estadoActual.personalDisponible,
            estadoUrgencia: urgencia.estadoActual
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};