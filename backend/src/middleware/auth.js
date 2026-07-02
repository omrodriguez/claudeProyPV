'use strict';

const supabase = require('../config/supabase-client');

/**
 * Middleware de autenticación.
 * Extrae el JWT del header Authorization, lo valida con Supabase
 * y adjunta los datos del usuario a req.user (incluyendo su rol).
 * Responde 401 si el token falta o es inválido.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    // Verificar que el header existe y tiene el formato esperado
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Token de autenticación requerido',
      });
    }

    const token = authHeader.split(' ')[1];

    // Validar el token contra Supabase Auth
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Token inválido o expirado',
      });
    }

    // Obtener el rol del usuario desde la tabla usuarios (la metadata de Supabase Auth no lo guarda)
    const { data: usuario, error: dbError } = await supabase
      .from('usuarios')
      .select('id_usuario, nombre_usuario, nombre_completo, rol, activo')
      .eq('id_usuario', user.id)
      .single();

    if (dbError || !usuario) {
      return res.status(401).json({
        success: false,
        error: 'Usuario no encontrado en el sistema',
      });
    }

    if (!usuario.activo) {
      return res.status(401).json({
        success: false,
        error: 'La cuenta de usuario está desactivada',
      });
    }

    // Adjuntar datos del usuario a la solicitud para uso en controladores
    req.user = {
      id: usuario.id_usuario,
      nombreUsuario: usuario.nombre_usuario,
      nombreCompleto: usuario.nombre_completo,
      rol: usuario.rol,
    };

    next();
  } catch (err) {
    console.error('[auth] Error inesperado en autenticación:', err.message);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
    });
  }
};

module.exports = { authenticate };
