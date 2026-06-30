const mongoose = require('mongoose');
const Urgencia = require('../models/Urgencia');
const Usuario = require('../models/Usuario');
const AuditoriaLog = require('../models/AuditoriaLog');
const recalcularColaUrgencia = require('../services/recalcularColaUrgencia');

// Personal médico solo puede iniciar/finalizar su propio turno: se ignora lo
// que venga en el body y se usa la identidad del token para evitar que
// alguien marque entrada/salida de otro profesional.
async function resolverIdentidadPropia(req) {
    const usuario = await Usuario.findById(req.usuario.id);
    if (!usuario) return null;
    return { personalId: usuario._id.toString(), nombre: usuario.nombre, rol: 'medico' };
}

exports.iniciarTurno = async (req, res) => {
    try {
        let { urgenciaId, personalId, nombre, rol } = req.body;

        if (req.usuario?.rol === 'personal_medico') {
            const propio = await resolverIdentidadPropia(req);
            if (!propio) return res.status(404).json({ error: 'Usuario no encontrado' });
            ({ personalId, nombre, rol } = propio);
        }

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
        let { urgenciaId, personalId } = req.body;

        if (req.usuario?.rol === 'personal_medico') {
            personalId = req.usuario.id;
        }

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

        // Build active staff list from AuditoriaLog:
        // For each personalId, take their most recent log — if it's inicio → active
        const logs = await AuditoriaLog.find({
            urgenciaId,
            accion: { $in: ['inicio_turno_personal', 'fin_turno_personal'] }
        }).sort({ createdAt: -1 });

        const seen = new Set();
        const personal = [];

        for (const log of logs) {
            const pid = log.codigoAcceso;
            if (seen.has(pid)) continue;
            seen.add(pid);

            if (log.accion === 'inicio_turno_personal') {
                const match = log.detalle?.match(/Profesional: (.+) \((.+)\)/);
                personal.push({
                    personalId: pid,
                    nombre: match?.[1] ?? pid,
                    rol: match?.[2] ?? 'desconocido',
                    horaInicioTurno: log.createdAt,
                });
            }
        }

        res.json({
            urgenciaId,
            nombre: urgencia.nombre,
            totalActivos: personal.length,
            personal,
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

        // Process logs oldest-first to pair inicio→fin into TurnoHistorial entries
        const logs = await AuditoriaLog.find(filtro).sort({ createdAt: 1 });

        const activos = {};
        const turnos = [];

        for (const log of logs) {
            const pid = log.codigoAcceso;
            if (log.accion === 'inicio_turno_personal') {
                activos[pid] = log;
            } else if (log.accion === 'fin_turno_personal' && activos[pid]) {
                const inicio = activos[pid];
                const match = inicio.detalle?.match(/Profesional: (.+) \((.+)\)/);
                const duracion = Math.round((new Date(log.createdAt) - new Date(inicio.createdAt)) / 60000);
                turnos.push({
                    personalId: pid,
                    nombre: match?.[1] ?? pid,
                    rol: match?.[2] ?? 'desconocido',
                    horaInicio: inicio.createdAt,
                    horaFin: log.createdAt,
                    duracionMinutos: duracion,
                });
                delete activos[pid];
            }
        }

        // Still-active shifts (no fin_turno yet within this period)
        for (const pid of Object.keys(activos)) {
            const inicio = activos[pid];
            const match = inicio.detalle?.match(/Profesional: (.+) \((.+)\)/);
            turnos.push({
                personalId: pid,
                nombre: match?.[1] ?? pid,
                rol: match?.[2] ?? 'desconocido',
                horaInicio: inicio.createdAt,
                horaFin: null,
                duracionMinutos: null,
            });
        }

        turnos.sort((a, b) => new Date(b.horaInicio) - new Date(a.horaInicio));

        res.json({
            dias: diasNum,
            desde,
            periodoConsultado: `Últimos ${diasNum} días`,
            total: turnos.length,
            turnos,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
