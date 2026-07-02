'use strict';

const supabase = require('../config/supabase-client');

// Busca un usuario por su nombre de usuario
const findByUsername = async (nombreUsuario) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id_usuario, nombre_usuario, nombre_completo, rol, activo')
    .eq('nombre_usuario', nombreUsuario)
    .single();

  if (error) return null;
  return data;
};

// Busca un usuario por su UUID (el mismo que emite Supabase Auth)
const findById = async (id) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id_usuario, nombre_usuario, nombre_completo, rol, activo')
    .eq('id_usuario', id)
    .single();

  if (error) return null;
  return data;
};

// Crea un usuario en Supabase Auth y actualiza el perfil que el trigger insertó automáticamente.
// El trigger handle_new_auth_user ya crea la fila en "usuarios" con nombre_usuario y rol
// provisionales; aquí los sobreescribimos con los valores reales enviados por el backend.
const createUser = async ({ nombreUsuario, nombreCompleto, email, password, rol }) => {
  // Paso 1: crear la cuenta de autenticación en Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      nombre_completo: nombreCompleto,
      rol,
    },
  });

  if (authError) throw new Error(authError.message);

  // Paso 2: actualizar el perfil que el trigger ya insertó con los valores definitivos
  const { data, error } = await supabase
    .from('usuarios')
    .update({
      nombre_usuario: nombreUsuario,
      nombre_completo: nombreCompleto,
      rol,
    })
    .eq('id_usuario', authData.user.id)
    .select()
    .single();

  if (error) {
    // Si el UPDATE falla revertimos la creación en Auth para no dejar huérfanos
    await supabase.auth.admin.deleteUser(authData.user.id);
    throw new Error(error.message);
  }

  return data;
};

// Lista todos los usuarios ordenados por nombre completo
const listUsers = async () => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id_usuario, nombre_usuario, nombre_completo, rol, activo, fecha_creacion')
    .order('nombre_completo');

  if (error) throw new Error(error.message);
  return data;
};

module.exports = { findByUsername, findById, createUser, listUsers };
