'use strict';

const supabase = require('../config/supabase-client');
const userModel = require('../models/user-model');

// POST /api/usuarios/login
// Autentica al usuario con Supabase Auth y devuelve el token junto con su rol
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    // Temporales 
    // console.log('[debug] auth data:', JSON.stringify(data));
    // console.log('[debug] auth error:', JSON.stringify(error));
    // Eliminar después de depurar

    if (error || !data.session) {
      // Mensaje genérico para no revelar si el usuario existe (HU-21 escenario de error)
      return res.status(401).json({
        success: false,
        error: 'Credenciales incorrectas',
      });
    }

    // Obtener los datos de perfil (incluyendo el rol) desde la tabla usuarios
    const usuario = await userModel.findById(data.user.id);

    //console.log('[debug] user.id:', JSON.stringify(data.user.id))

    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales incorrectas',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        token: data.session.access_token,
        usuario: {
          id: usuario.id_usuario,
          nombreUsuario: usuario.nombre_usuario,
          nombreCompleto: usuario.nombre_completo,
          rol: usuario.rol,
        },
      },
    });
  } catch (err) {
    console.error('[user-controller] login:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/usuarios/me
// Devuelve los datos del usuario autenticado (adjuntados por el middleware authenticate)
const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.user,
  });
};

// POST /api/usuarios
// Crea un nuevo usuario; solo accesible por administradores (protegido con requireRole)
const createUser = async (req, res) => {
  try {
    const { nombreUsuario, nombreCompleto, email, password, rol } = req.body;

    const nuevoUsuario = await userModel.createUser({
      nombreUsuario,
      nombreCompleto,
      email,
      password,
      rol,
    });

    return res.status(201).json({
      success: true,
      data: {
        id: nuevoUsuario.id_usuario,
        nombreUsuario: nuevoUsuario.nombre_usuario,
        nombreCompleto: nuevoUsuario.nombre_completo,
        rol: nuevoUsuario.rol,
      },
    });
  } catch (err) {
    console.error('[user-controller] createUser:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/usuarios
// Lista todos los usuarios; solo accesible por administradores
const listUsers = async (req, res) => {
  try {
    const usuarios = await userModel.listUsers();
    return res.status(200).json({ success: true, data: usuarios });
  } catch (err) {
    console.error('[user-controller] listUsers:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = { login, getMe, createUser, listUsers };
