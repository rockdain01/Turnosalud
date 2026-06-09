const express = require('express');
const router = express.Router();
const { iniciarTurno, finalizarTurno, obtenerActivos, obtenerHistorial } = require('../controllers/personal.controller');
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');

// HU-21: Gestión Turnos Personal
router.post('/turno/iniciar',   verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), iniciarTurno);
router.post('/turno/finalizar', verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), finalizarTurno);

// HU-21: Consultar personal activo y historial de turnos
router.get('/turno/activos/:urgenciaId', verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), obtenerActivos);
router.get('/turno/historial',           verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), obtenerHistorial);

module.exports = router;
