'use strict';

const supabase = require('../config/supabase-client');

/**
 * Registra una operación sensible en la tabla de auditoría.
 * Se usa en ajustes de inventario, cancelaciones, devoluciones y cambios de precio.
 *
 * @param {object} params
 * @param {number} params.userId   - ID del usuario que realizó la acción
 * @param {string} params.action   - Nombre de la acción (ej. 'ajuste_inventario', 'cancelar_venta')
 * @param {string} params.table    - Tabla afectada (ej. 'productos', 'ventas')
 * @param {number} params.recordId - ID del registro afectado
 * @param {object} params.before   - Valores antes de la operación
 * @param {object} params.after    - Valores después de la operación
 */
const logAudit = async ({ userId, action, table, recordId, before = null, after = null }) => {
  try {
    const { error } = await supabase.from('auditoria').insert({
      id_usuario: userId,
      accion: action,
      tabla: table,
      id_registro: recordId,
      valores_antes: before ? JSON.stringify(before) : null,
      valores_despues: after ? JSON.stringify(after) : null,
      fecha: new Date().toISOString(),
    });

    // Los errores de auditoría no deben interrumpir la operación principal
    if (error) {
      console.error('[audit-log] No se pudo registrar la auditoría:', error.message);
    }
  } catch (err) {
    console.error('[audit-log] Error inesperado al registrar auditoría:', err.message);
  }
};

module.exports = { logAudit };
