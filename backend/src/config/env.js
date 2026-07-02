'use strict';

// Carga las variables de entorno desde el archivo .env
require('dotenv').config();

// Variables requeridas para que el servidor funcione correctamente
const REQUIRED_VARS = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'PORT',
];

// Validación al arranque: si falta alguna variable, el proceso termina con un mensaje claro
const missing = REQUIRED_VARS.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`[env] Error: faltan las siguientes variables de entorno: ${missing.join(', ')}`);
  console.error('[env] Revisa tu archivo .env (copia .env.example como punto de partida)');
  process.exit(1);
}

module.exports = {
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
};
