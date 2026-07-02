'use strict';

const supabase = require('../config/supabase-client');

// Convierte los IDs BIGSERIAL que Supabase devuelve como string a número
const parseIds = (row) => {
  if (!row) return row;
  return {
    ...row,
    id_corte: row.id_corte ? Number(row.id_corte) : row.id_corte,
  };
};

// Busca el turno abierto de un usuario (debe existir como máximo uno)
const findOpenByUser = async (userId) => {
  const { data, error } = await supabase
    .from('corte_caja')
    .select('*')
    .eq('id_usuario', userId)
    .eq('estado', 'abierto')
    .single();

  if (error) return null;
  return parseIds(data);
};

// Crea un nuevo turno de caja (apertura)
const createShift = async ({ userId, fondoInicial }) => {
  const { data, error } = await supabase
    .from('corte_caja')
    .insert({
      id_usuario: userId,
      fondo_inicial: fondoInicial,
      total_ventas_efectivo: 0,
      total_ventas_tarjeta: 0,
      total_ventas_mixto: 0,
      estado: 'abierto',
      fecha_apertura: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return parseIds(data);
};

// Obtiene un turno por su ID
const findById = async (id) => {
  const { data, error } = await supabase
    .from('corte_caja')
    .select('*')
    .eq('id_corte', Number(id))
    .single();

  if (error) return null;
  return parseIds(data);
};

// Acumula los totales de venta en el turno según el método de pago
const accumulateSale = async (corteId, { metodoPago, montoEfectivo, montoTarjeta }) => {
  // Obtener los totales actuales del turno
  const current = await findById(corteId);
  if (!current) throw new Error('Turno de caja no encontrado');

  const update = {};
  if (metodoPago === 'efectivo') {
    update.total_ventas_efectivo = Number(current.total_ventas_efectivo) + Number(montoEfectivo);
  } else if (metodoPago === 'tarjeta') {
    update.total_ventas_tarjeta = Number(current.total_ventas_tarjeta) + Number(montoTarjeta);
  } else if (metodoPago === 'mixto') {
    update.total_ventas_efectivo = Number(current.total_ventas_efectivo) + Number(montoEfectivo);
    update.total_ventas_tarjeta  = Number(current.total_ventas_tarjeta)  + Number(montoTarjeta);
    update.total_ventas_mixto    = Number(current.total_ventas_mixto)    + Number(montoEfectivo) + Number(montoTarjeta);
  }

  const { data, error } = await supabase
    .from('corte_caja')
    .update(update)
    .eq('id_corte', Number(corteId))
    .select()
    .single();

  if (error) throw new Error(error.message);
  return parseIds(data);
};

// Cierra el turno con el resultado del arqueo físico
const closeShift = async (id, { totalEfectivoEsperado, totalEfectivoContado, diferencia, comentarioDiferencia }) => {
  const { data, error } = await supabase
    .from('corte_caja')
    .update({
      estado: 'cerrado',
      fecha_cierre: new Date().toISOString(),
      total_efectivo_esperado: totalEfectivoEsperado,
      total_efectivo_contado: totalEfectivoContado,
      diferencia,
      comentario_diferencia: comentarioDiferencia || null,
    })
    .eq('id_corte', Number(id))
    .select()
    .single();

  if (error) throw new Error(error.message);
  return parseIds(data);
};

// Lista cortes históricos con filtro opcional por rango de fecha
const listShifts = async ({ desde, hasta } = {}) => {
  let query = supabase
    .from('corte_caja')
    .select(`
      id_corte, id_usuario, estado, fondo_inicial,
      total_ventas_efectivo, total_ventas_tarjeta, total_ventas_mixto,
      total_efectivo_esperado, total_efectivo_contado, diferencia,
      comentario_diferencia, fecha_apertura, fecha_cierre
    `)
    .order('fecha_apertura', { ascending: false });

  if (desde) query = query.gte('fecha_apertura', desde);
  if (hasta) query = query.lte('fecha_apertura', hasta);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data.map(parseIds);
};

module.exports = { findOpenByUser, createShift, findById, accumulateSale, closeShift, listShifts };
