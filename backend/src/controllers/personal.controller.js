const mongoose = require('mongoose');
const Urgencia = require('../models/Urgencia');
const AuditoriaLog = require('../models/AuditoriaLog');
const recalcularColaUrgencia = require('../services/recalcularColaUrgencia');

exports.iniciarTurno = async (req, res) => {
    try {
        const { urgenciaId, personalId, nombre, rol } = req.body;

        const urgencia = await Urgencia.findById(urgenciaId);
        if (!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        urgencia.estadoActual.personalDisponible += 1;
        await urgencia.save();

        await recalcularColaUrgencia(urgencia._id, urgencia.estadoActual.personalDisponible);

        await AuditoriaLog.create({
            codigoAcceso: personalId,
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
        if (!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        if (urgencia.estadoActual.personalDisponible > 0) {
            urgencia.estadoActual.personalDisponible -= 1;
        }
        await urgencia.save();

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

exports.obtenerActivos = async (req, res) => {
    try {
        const { urgenciaId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
            return res.status(400).json({ error: 'ID de urgencia inválido' });
        }

        const urgencia = await Urgencia.findById(urgenciaId);
        if (!urgencia) return res.status(404).json({ error: 'Urgencia no encontrada' });

        res.json({
            urgenciaId,
            nombre: urgencia.nombre,
            personalActivo: urgencia.estadoActual.personalDisponible,
            estadoActual: urgencia.estadoActual
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.obtenerHistorial = async (req, res) => {
    try {
        const { urgenciaId, dias = 30 } = req.query;

        const diasNum = parseInt(dias);
        if (isNaN(diasNum) || diasNum < 1 || diasNum > 365) {
            return res.status(400).json({ error: 'El parámetro dias debe ser un número entre 1 y 365' });
        }

        const desde = new Date();
        desde.setDate(desde.getDate() - diasNum);

        const filtro = {
            accion: { $in: ['inicio_turno_personal', 'fin_turno_personal'] },
            createdAt: { $gte: desde }
        };

        if (urgenciaId) {
            if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
                return res.status(400).json({ error: 'ID de urgencia inválido' });
            }
            filtro.urgenciaId = new mongoose.Types.ObjectId(urgenciaId);
        }

        const historial = await AuditoriaLog.find(filtro).sort({ createdAt: -1 });

        res.json({
            dias: diasNum,
            desde,
            total: historial.length,
            historial
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
