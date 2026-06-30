const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const PacienteCola = require('../models/PacienteCola');

function formatearPeriodo(id, agruparPor) {
    switch (agruparPor) {
        case 'mes':
            return `${id.anio}-${String(id.mes).padStart(2, '0')}`;
        case 'semana':
            return `${id.anio} semana ${id.semana}`;
        case 'franja':
            return id.franja;
        default: // dia
            return `${id.anio}-${String(id.mes).padStart(2, '0')}-${String(id.dia).padStart(2, '0')}`;
    }
}

function formatearDatos(reporte, agruparPor, numDias) {
    const divisor = { dia: 1, semana: 7, mes: 30, franja: numDias }[agruparPor] ?? 1;
    return reporte.map(d => ({
        periodo: formatearPeriodo(d._id, agruparPor),
        urgenciaId: d._id.urgenciaId,
        urgencia: d._id.urgenciaNombre || 'Sin nombre',
        pacientesAtendidos: d.pacientesAtendidos,
        tiempoPromedioEspera: Math.round(d.tiempoPromedioEspera * 10) / 10,
        promedioDiario: Math.round(d.pacientesAtendidos / divisor * 10) / 10,
        nivelOcupacion: Math.round(d.nivelOcupacion * 1000) / 1000,
    }));
}

function buildGroupId(agruparPor) {
    const base = { urgenciaId: '$urgenciaId', urgenciaNombre: '$urgenciaInfo.nombre' };
    switch (agruparPor) {
        case 'mes':
            return { ...base, anio: { $year: '$horaIngreso' }, mes: { $month: '$horaIngreso' } };
        case 'semana':
            return { ...base, anio: { $year: '$horaIngreso' }, semana: { $week: '$horaIngreso' } };
        case 'franja':
            return {
                ...base,
                franja: {
                    $switch: {
                        branches: [
                            { case: { $and: [{ $gte: [{ $hour: '$horaIngreso' }, 8] }, { $lt: [{ $hour: '$horaIngreso' }, 14] }] }, then: 'Mañana (08-14h)' },
                            { case: { $and: [{ $gte: [{ $hour: '$horaIngreso' }, 14] }, { $lt: [{ $hour: '$horaIngreso' }, 20] }] }, then: 'Tarde (14-20h)' },
                        ],
                        default: 'Noche (20-08h)',
                    },
                },
            };
        default: // dia
            return { ...base, anio: { $year: '$horaIngreso' }, mes: { $month: '$horaIngreso' }, dia: { $dayOfMonth: '$horaIngreso' } };
    }
}

function buildSort(agruparPor) {
    switch (agruparPor) {
        case 'mes':    return { '_id.anio': 1, '_id.mes': 1 };
        case 'semana': return { '_id.anio': 1, '_id.semana': 1 };
        case 'franja': return { '_id.franja': 1 };
        default:       return { '_id.anio': 1, '_id.mes': 1, '_id.dia': 1 };
    }
}

exports.generarReporteHistorico = async (req, res) => {
    try {
        let { urgenciaId, fechaDesde, fechaHasta, formato, franjaHoraria, agruparPor = 'dia' } = req.query;

        if (!fechaDesde || !fechaHasta) {
            return res.status(400).json({ error: 'Debes enviar fechaDesde y fechaHasta' });
        }

        // admin_hospital solo puede ver reportes de su propia urgencia, no de toda la red
        if (req.usuario?.rol === 'admin_hospital') {
            if (!req.usuario.urgenciaAsignada) {
                return res.status(403).json({ error: 'No tienes una urgencia asignada.' });
            }
            urgenciaId = req.usuario.urgenciaAsignada;
        }

        const hasta = new Date(fechaHasta);
        hasta.setHours(23, 59, 59, 999);

        const filtro = {
            horaIngreso: { $gte: new Date(fechaDesde), $lte: hasta },
        };

        if (urgenciaId) {
            if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
                return res.status(400).json({ error: 'urgenciaId inválido. Debe ser un MongoDB ObjectId de 24 caracteres hexadecimales.' });
            }
            filtro.urgenciaId = new mongoose.Types.ObjectId(urgenciaId);
        }

        if (franjaHoraria && franjaHoraria !== 'todas') {
            if (franjaHoraria === 'manana') {
                filtro.$expr = { $and: [{ $gte: [{ $hour: '$horaIngreso' }, 8] }, { $lt: [{ $hour: '$horaIngreso' }, 14] }] };
            } else if (franjaHoraria === 'tarde') {
                filtro.$expr = { $and: [{ $gte: [{ $hour: '$horaIngreso' }, 14] }, { $lt: [{ $hour: '$horaIngreso' }, 20] }] };
            } else if (franjaHoraria === 'noche') {
                filtro.$expr = { $or: [{ $gte: [{ $hour: '$horaIngreso' }, 20] }, { $lt: [{ $hour: '$horaIngreso' }, 8] }] };
            }
        }

        const groupId = buildGroupId(agruparPor);

        const numDias = Math.max(1, Math.round((hasta.getTime() - new Date(fechaDesde).getTime()) / (1000 * 60 * 60 * 24)) + 1);

        // capacidadBase es capacidad diaria; escalarla al período agrupado para que % sea comparable
        const diasPorPeriodo = { dia: 1, semana: 7, mes: 30, franja: 1 };
        const multiplicadorCapacidad = diasPorPeriodo[agruparPor] ?? 1;

        const reporte = await PacienteCola.aggregate([
            { $match: filtro },
            {
                $lookup: {
                    from: 'urgencias',
                    localField: 'urgenciaId',
                    foreignField: '_id',
                    as: 'urgenciaInfo',
                }
            },
            { $unwind: { path: '$urgenciaInfo', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: groupId,
                    pacientesAtendidos:   { $sum: 1 },
                    tiempoPromedioEspera: { $avg: '$tiempoEstimado' },
                    capacidadBase:        { $first: '$urgenciaInfo.capacidadBase' },
                }
            },
            {
                $addFields: {
                    nivelOcupacion: {
                        $cond: {
                            if:   { $gt: [{ $ifNull: ['$capacidadBase', 0] }, 0] },
                            then: { $divide: ['$pacientesAtendidos', { $multiply: ['$capacidadBase', multiplicadorCapacidad] }] },
                            else: 0,
                        }
                    }
                }
            },
            { $sort: buildSort(agruparPor) },
        ]);

        const datos = formatearDatos(reporte, agruparPor, numDias);

        // ── CSV ────────────────────────────────────────────────────────────────
        if (formato === 'csv') {
            const headers = 'Periodo,Urgencia,PacientesAtendidos,TiempoPromedioEspera(min),PromedioPacientesPorDia,NivelOcupacion';
            const filas = datos.map(d =>
                `"${d.periodo}","${d.urgencia}",${d.pacientesAtendidos},${d.tiempoPromedioEspera},${d.promedioDiario},${(d.nivelOcupacion * 100).toFixed(1)}%`
            );
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="reporte-historico.csv"');
            return res.send([headers, ...filas].join('\n'));
        }

        // ── PDF ────────────────────────────────────────────────────────────────
        if (formato === 'pdf') {
            const doc = new PDFDocument({ margin: 50, size: 'A4' });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="reporte-historico.pdf"');
            doc.pipe(res);

            doc.fontSize(16).font('Helvetica-Bold')
               .text('Reporte Histórico — TurnoSalud', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(10).font('Helvetica')
               .text(`Período: ${fechaDesde}  →  ${fechaHasta}`)
               .text(`Total períodos: ${datos.length}`);
            if (urgenciaId) doc.text(`Filtro urgencia: ${urgenciaId}`);
            doc.moveDown();

            const col = { periodo: 50, urgencia: 150, pacientes: 250, tiempo: 305, promedio: 365, ocupacion: 425 };
            let rowY = doc.y;

            doc.font('Helvetica-Bold').fontSize(8);
            doc.text('Período',         col.periodo,  rowY);
            doc.text('Urgencia',        col.urgencia, rowY);
            doc.text('Pacientes',       col.pacientes,rowY);
            doc.text('T.Prom(min)',     col.tiempo,   rowY);
            doc.text('Prom.pac/día',    col.promedio, rowY);
            doc.text('Ocupación',       col.ocupacion,rowY);
            rowY += 14;
            doc.moveTo(50, rowY).lineTo(545, rowY).stroke();
            rowY += 4;

            doc.font('Helvetica').fontSize(7);
            for (const d of datos) {
                if (rowY > 760) {
                    doc.addPage();
                    rowY = 50;
                }
                doc.text(d.periodo,                            col.periodo,  rowY, { width: 95 });
                doc.text(d.urgencia,                           col.urgencia, rowY, { width: 95 });
                doc.text(String(d.pacientesAtendidos),         col.pacientes,rowY, { width: 50 });
                doc.text(String(d.tiempoPromedioEspera),       col.tiempo,   rowY, { width: 55 });
                doc.text(String(d.promedioDiario),             col.promedio, rowY, { width: 55 });
                doc.text(`${(d.nivelOcupacion * 100).toFixed(1)}%`, col.ocupacion, rowY, { width: 60 });
                rowY += 13;
            }

            doc.end();
            return;
        }

        // ── JSON (default) ─────────────────────────────────────────────────────
        res.status(200).json({
            filtros: { urgenciaId, fechaDesde, fechaHasta },
            total: datos.length,
            datos
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
