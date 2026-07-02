'use strict';

const supabase = require('../config/supabase-client');

// Convierte los IDs BIGSERIAL que Supabase devuelve como string a número
const parseIds = (row) => {
  if (!row) return row;
  return {
    ...row,
    id_venta: row.id_venta ? Number(row.id_venta) : row.id_venta,
    id_corte_caja: row.id_corte_caja ? Number(row.id_corte_caja) : row.id_corte_caja,
    id_venta_original: row.id_venta_original ? Number(row.id_venta_original) : row.id_venta_original,
  };
};

// Inserta el encabezado de venta y sus líneas de detalle en una sola operación secuencial
const createSale = async ({ corteId, userId, subtotal, descuento, total, metodoPago, montoEfectivo, montoTarjeta, cambio, userAuthDescuento, items }) => {
  // Insertar encabezado de la venta
  const { data: venta, error: ventaError } = await supabase
    .from('ventas')
    .insert({
      id_corte_caja: corteId,
      id_usuario: userId,
      subtotal,
      descuento,
      total,
      metodo_pago: metodoPago,
      monto_efectivo: montoEfectivo,
      monto_tarjeta: montoTarjeta,
      cambio,
      estado: 'finalizada',
      id_usuario_autorizo_descuento: userAuthDescuento || null,
      fecha_venta: new Date().toISOString(),
    })
    .select()
    .single();

  if (ventaError) throw new Error(ventaError.message);

  const ventaParseada = parseIds(venta);

  // Insertar líneas de detalle asociadas a la venta
  const detailRows = items.map((item) => ({
    id_venta: ventaParseada.id_venta,
    id_producto: Number(item.idProducto),
    cantidad: item.cantidad,
    precio_unitario: item.precioUnitario,
    descuento_unitario: item.descuentoUnitario || 0,
    subtotal: item.subtotal,
  }));

  const { error: detailError } = await supabase.from('detalle_venta').insert(detailRows);
  if (detailError) throw new Error(detailError.message);

  return ventaParseada;
};

// Obtiene una venta por su ID incluyendo su detalle
const findById = async (id) => {
  const { data, error } = await supabase
    .from('ventas')
    .select(`
      *,
      detalle_venta (
        id_detalle, id_producto, cantidad, precio_unitario, descuento_unitario, subtotal,
        productos ( nombre, sku )
      )
    `)
    .eq('id_venta', Number(id))
    .single();

  if (error) return null;
  return parseIds(data);
};

// Lista ventas con filtros opcionales
const listSales = async ({ corteId, estado, desde, hasta } = {}) => {
  let query = supabase
    .from('ventas')
    .select('id_venta, id_corte_caja, id_usuario, fecha_venta, total, metodo_pago, estado')
    .order('fecha_venta', { ascending: false });

  if (corteId) query = query.eq('id_corte_caja', Number(corteId));
  if (estado)  query = query.eq('estado', estado);
  if (desde)   query = query.gte('fecha_venta', desde);
  if (hasta)   query = query.lte('fecha_venta', hasta);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data.map(parseIds);
};

// Actualiza el estado de una venta (cancelada / devuelta / devuelta_parcial)
const updateStatus = async (id, estado) => {
  const { data, error } = await supabase
    .from('ventas')
    .update({ estado })
    .eq('id_venta', Number(id))
    .select()
    .single();

  if (error) throw new Error(error.message);
  return parseIds(data);
};

// Crea una venta de tipo devolución vinculada a la venta original
const createRefund = async ({ ventaOriginalId, userId, corteId, items, total, metodoPago }) => {
  const { data: devolucion, error } = await supabase
    .from('ventas')
    .insert({
      id_corte_caja: Number(corteId),
      id_usuario: userId,
      id_venta_original: Number(ventaOriginalId),
      subtotal: total,
      descuento: 0,
      total,
      metodo_pago: metodoPago,
      monto_efectivo: metodoPago === 'tarjeta' ? 0 : total,
      monto_tarjeta: metodoPago === 'tarjeta' ? total : 0,
      cambio: 0,
      estado: 'devuelta',
      fecha_venta: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  const devolucionParsed = parseIds(devolucion);

  // Insertar el detalle de lo devuelto
  const detailRows = items.map((item) => ({
    id_venta: devolucionParsed.id_venta,
    id_producto: Number(item.idProducto),
    cantidad: item.cantidad,
    precio_unitario: item.precioUnitario,
    descuento_unitario: 0,
    subtotal: item.subtotal,
  }));

  const { error: detailError } = await supabase.from('detalle_venta').insert(detailRows);
  if (detailError) throw new Error(detailError.message);

  return devolucionParsed;
};

module.exports = { createSale, findById, listSales, updateStatus, createRefund };
