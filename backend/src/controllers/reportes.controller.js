const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const PacienteCola = require('../models/PacienteCola');

const formatearDatos = (reporte) => reporte.map(d => ({
    periodo: `${d._id.anio}-${String(d._id.mes).padStart(2,'0')}-${String(d._id.dia).padStart(2,'0')} ${String(d._id.hora).padStart(2,'0')}:00`,
    urgenciaId: d._id.urgenciaId,
    urgencia: d._id.urgenciaNombre || 'Sin nombre',
    pacientesAtendidos: d.pacientesAtendidos,
    tiempoPromedioEspera: Math.round(d.tiempoPromedioEspera * 10) / 10,
    nivelOcupacion: Math.round(d.nivelOcupacion * 1000) / 1000,
}));

exports.generarReporteHistorico = async (req, res) => {
    try {
        const { urgenciaId, fechaDesde, fechaHasta, formato, franjaHoraria } = req.query;

        if (!fechaDesde || !fechaHasta) {
            return res.status(400).json({ error: 'Debes enviar fechaDesde y fechaHasta' });
        }

        const hasta = new Date(fechaHasta);
        hasta.setHours(23, 59, 59, 999);

        const filtro = {
            horaIngreso: {
                $gte: new Date(fechaDesde),
                $lte: hasta,
            }
        };

        if (urgenciaId) {
            if (!mongoose.Types.ObjectId.isValid(urgenciaId)) {
                return res.status(400).json({ error: 'urgenciaId inválido. Debe ser un MongoDB ObjectId de 24 caracteres hexadecimales.' });
            }
            filtro.urgenciaId = new mongoose.Types.ObjectId(urgenciaId);
        }

        if (franjaHoraria && franjaHoraria !== 'todas') {
            if (franjaHoraria === 'manana') {
                filtro.$expr = { $and: [
                    { $gte: [{ $hour: '$horaIngreso' }, 8] },
                    { $lt:  [{ $hour: '$horaIngreso' }, 14] },
                ]};
            } else if (franjaHoraria === 'tarde') {
                filtro.$expr = { $and: [
                    { $gte: [{ $hour: '$horaIngreso' }, 14] },
                    { $lt:  [{ $hour: '$horaIngreso' }, 20] },
                ]};
            } else if (franjaHoraria === 'noche') {
                filtro.$expr = { $or: [
                    { $gte: [{ $hour: '$horaIngreso' }, 20] },
                    { $lt:  [{ $hour: '$horaIngreso' }, 8] },
                ]};
            }
        }

        const reporte = await PacienteCola.aggregate([
            { $match: filtro },
            {
                $lookup: {
                    from: 'urgencias',
                    localField: 'urgenciaId',
                    foreignField: '_id',
                    as: 'urgenciaInfo'
                }
            },
            { $unwind: { path: '$urgenciaInfo', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: {
                        anio:          { $year: '$horaIngreso' },
                        mes:           { $month: '$horaIngreso' },
                        dia:           { $dayOfMonth: '$horaIngreso' },
                        hora:          { $hour: '$horaIngreso' },
                        urgenciaId:    '$urgenciaId',
                        urgenciaNombre:'$urgenciaInfo.nombre'
                    },
                    pacientesAtendidos:  { $sum: 1 },
                    tiempoPromedioEspera:{ $avg: '$tiempoEstimado' },
                    capacidadBase:       { $first: '$urgenciaInfo.capacidadBase' }
                }
            },
            {
                $addFields: {
                    nivelOcupacion: {
                        $cond: {
                            if:   { $gt: [{ $ifNull: ['$capacidadBase', 0] }, 0] },
                            then: { $divide: ['$pacientesAtendidos', '$capacidadBase'] },
                            else: 0
                        }
                    }
                }
            },
            { $sort: { '_id.anio': 1, '_id.mes': 1, '_id.dia': 1, '_id.hora': 1 } }
        ]);

        const datos = formatearDatos(reporte);

        // ── CSV ────────────────────────────────────────────────────────────────
        if (formato === 'csv') {
            const headers = 'Periodo,Urgencia,PacientesAtendidos,TiempoPromedioEspera(min),NivelOcupacion';
            const filas = datos.map(d =>
                `"${d.periodo}","${d.urgencia}",${d.pacientesAtendidos},${d.tiempoPromedioEspera},${(d.nivelOcupacion * 100).toFixed(1)}%`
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

            const col = { periodo: 50, urgencia: 180, pacientes: 320, tiempo: 390, ocupacion: 470 };
            let rowY = doc.y;

            doc.font('Helvetica-Bold').fontSize(8);
            doc.text('Período',         col.periodo,  rowY);
            doc.text('Urgencia',        col.urgencia, rowY);
            doc.text('Pacientes',       col.pacientes,rowY);
            doc.text('T.Prom(min)',     col.tiempo,   rowY);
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
                doc.text(d.periodo,                            col.periodo,  rowY, { width: 125 });
                doc.text(d.urgencia,                           col.urgencia, rowY, { width: 135 });
                doc.text(String(d.pacientesAtendidos),         col.pacientes,rowY, { width: 65 });
                doc.text(String(d.tiempoPromedioEspera),       col.tiempo,   rowY, { width: 75 });
                doc.text(`${(d.nivelOcupacion*100).toFixed(1)}%`, col.ocupacion, rowY, { width: 60 });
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
