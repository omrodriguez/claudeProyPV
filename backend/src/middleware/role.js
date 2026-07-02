'use strict';

/**
 * Middleware parametrizable de autorización por rol.
 * Se usa después de authenticate().
 *
 * Ejemplo de uso en rutas:
 *   router.post('/ajustes', authenticate, requireRole('administrador'), controller)
 *
 * @param {...string} roles - Roles permitidos para acceder a la ruta
 */
const requireRole = (...roles) => (req, res, next) => {
  // req.user es adjuntado por el middleware authenticate
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'No autenticado',
    });
  }

  // Verificar que el rol del usuario esté dentro de los roles permitidos
  if (!roles.includes(req.user.rol)) {
    return res.status(403).json({
      success: false,
      error: 'No tiene permisos para esta acción',
    });
  }

  next();
};

module.exports = { requireRole };
