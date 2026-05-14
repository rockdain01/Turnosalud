function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    const rol = req.headers["x-role"];

    if (!rol) {
      return res.status(401).json({
        error: "Rol no enviado. Debes incluir el header x-role.",
      });
    }

    if (!rolesPermitidos.includes(rol)) {
      return res.status(403).json({
        error: "No tienes permiso para realizar esta acción.",
        rolRecibido: rol,
        rolesPermitidos,
      });
    }

    next();
  };
}

module.exports = requireRole;