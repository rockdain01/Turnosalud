const express = require('express');
const router = express.Router();
const { iniciarTurno, finalizarTurno } = require('../controllers/personal.controller');
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');

// HU-21: Gestión Turnos Personal
router.post('/turno/iniciar', verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), iniciarTurno);
router.post('/turno/finalizar', verificarToken, requireRolJWT('admin_hospital', 'jefe_turno'), finalizarTurno);

module.exports = router;