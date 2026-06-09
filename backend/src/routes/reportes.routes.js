const express = require('express');
const router = express.Router();
const { generarReporteHistorico } = require('../controllers/reportes.controller');
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');

// HU-20: Reportes Históricos (admin_sistema / admin_hospital)
router.get('/historico', verificarToken, requireRolJWT('admin_sistema', 'admin_hospital'), generarReporteHistorico);

module.exports = router;