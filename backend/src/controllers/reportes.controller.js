const mongoose = require('mongoose');
const PacienteCola = require('../models/PacienteCola');

exports.generarReporteHistorico = async (req, res) => {
    try {
        // En Swagger definiste los filtros por query params
        const { urgenciaId, fechaDesde, fechaHasta } = req.query;

        if (!fechaDesde || !fechaHasta) {
            return res.status(400).json({ error: 'Debes enviar fechaDesde y fechaHasta' });
        }

        let filtro = {
            horaIngreso: { 
                $gte: new Date(fechaDesde), 
                $lte: new Date(fechaHasta) 
            }
        };

        if (urgenciaId) {
            filtro.urgenciaId = mongoose.Types.ObjectId(urgenciaId);
        }

        // Agregación de Mongoose para promediar tiempos y agrupar por fecha/hora
        const reporte = await PacienteCola.aggregate([
            { $match: filtro },
            {
                $group: {
                    _id: {
                        anio: { $year: "$horaIngreso" },
                        mes: { $month: "$horaIngreso" },
                        dia: { $dayOfMonth: "$horaIngreso" },
                        hora: { $hour: "$horaIngreso" }
                    },
                    pacientesAtendidos: { $sum: 1 },
                    tiempoPromedioEspera: { $avg: "$tiempoEstimado" }
                }
            },
            { $sort: { "_id.anio": 1, "_id.mes": 1, "_id.dia": 1, "_id.hora": 1 } }
        ]);

        res.status(200).json({
            filtros: { urgenciaId, fechaDesde, fechaHasta },
            datos: reporte
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};