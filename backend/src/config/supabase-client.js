'use strict';

const { createClient } = require('@supabase/supabase-js');
const { supabaseUrl, supabaseServiceRoleKey } = require('./env');
const { ws } = require('ws');

// Instancia única del cliente de Supabase con la llave de servicio
// La service role key omite las políticas de RLS; la autorización se controla en los middlewares de Express
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    // Desactivar la persistencia de sesión en el servidor (no es un cliente de navegador)
    persistSession: false,
    realtime: { transport: ws },
    autoRefreshToken: false,
  },
});

module.exports = supabase;
