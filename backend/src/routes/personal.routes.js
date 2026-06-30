const express = require('express');
const router = express.Router();
const { iniciarTurno, finalizarTurno, obtenerActivos, obtenerHistorial } = require('../controllers/personal.controller');
const { verificarToken, requireRolJWT } = require('../middlewares/authJWT');

function checkUrgenciaAccess(getUrgenciaId) {
  return (req, res, next) => {
    if (req.usuario.rol === 'admin_sistema') return next();
    const urgenciaId = getUrgenciaId(req);
    if (!urgenciaId || !req.usuario.urgenciaAsignada ||
        req.usuario.urgenciaAsignada.toString() !== urgenciaId) {
      return res.status(403).json({ error: 'Solo puedes gestionar personal de tu urgencia asignada.' });
    }
    next();
  };
}

const roles = ['admin_hospital', 'jefe_turno', 'admin_sistema', 'personal_medico'];

router.post('/turno/iniciar',
  verificarToken, requireRolJWT(...roles),
  checkUrgenciaAccess(req => req.body.urgenciaId),
  iniciarTurno
);

router.post('/turno/finalizar',
  verificarToken, requireRolJWT(...roles),
  checkUrgenciaAccess(req => req.body.urgenciaId),
  finalizarTurno
);

router.get('/turno/activos/:urgenciaId',
  verificarToken, requireRolJWT(...roles),
  checkUrgenciaAccess(req => req.params.urgenciaId),
  obtenerActivos
);

router.get('/turno/historial',
  verificarToken, requireRolJWT(...roles),
  checkUrgenciaAccess(req => req.query.urgenciaId),
  obtenerHistorial
);

module.exports = router;
