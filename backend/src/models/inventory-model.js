'use strict';

const supabase = require('../config/supabase-client');

// Inserta un movimiento de inventario en la bitácora inmutable
const createMovement = async ({ productId, userId, ventaId, tipoMovimiento, cantidad, stockResultante, motivo, proveedor, costoUnitario, comentario }) => {
  const { data, error } = await supabase
    .from('movimientos_inventario')
    .insert({
      id_producto: productId,
      id_usuario: userId,
      id_venta: ventaId || null,
      tipo_movimiento: tipoMovimiento,
      cantidad,
      stock_resultante: stockResultante,
      motivo: motivo || null,
      proveedor: proveedor || null,
      costo_unitario: costoUnitario || null,
      comentario: comentario || null,
      fecha_movimiento: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

// Lista movimientos de un producto ordenados por fecha descendente (historial HU-16)
const listMovementsByProduct = async (productId) => {
  const { data, error } = await supabase
    .from('movimientos_inventario')
    .select(`
      id_movimiento, tipo_movimiento, cantidad, stock_resultante,
      motivo, proveedor, costo_unitario, comentario, fecha_movimiento,
      usuarios ( nombre_usuario, nombre_completo )
    `)
    .eq('id_producto', productId)
    .order('fecha_movimiento', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
};

// Devuelve los productos activos cuyo stock está en o por debajo del mínimo (HU-15)
const getLowStockProducts = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('id_producto, sku, nombre, categoria, stock_actual, stock_minimo')
    .eq('activo', true)
    .filter('stock_actual', 'lte', supabase.raw('stock_minimo'))
    .order('nombre');

  // Supabase no soporta comparar dos columnas directamente con .filter en el SDK;
  // se usa RPC o se filtra en memoria para compatibilidad segura
  if (error) throw new Error(error.message);
  return data;
};

// Alternativa segura para stock bajo: traer todos activos y filtrar en memoria
const getLowStockProductsSafe = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('id_producto, sku, nombre, categoria, stock_actual, stock_minimo')
    .eq('activo', true)
    .order('nombre');

  if (error) throw new Error(error.message);

  // Filtrar en memoria los que tienen stock_actual <= stock_minimo
  return data.filter((p) => p.stock_actual <= p.stock_minimo);
};

// Suma el valor total del inventario agrupado por costo y precio de venta (HU spec §7)
const getInventoryValue = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('stock_actual, costo, precio_venta')
    .eq('activo', true);

  if (error) throw new Error(error.message);

  // Calcular totales en memoria para máxima compatibilidad
  const totalCosto = data.reduce((acc, p) => acc + p.stock_actual * Number(p.costo), 0);
  const totalVenta = data.reduce((acc, p) => acc + p.stock_actual * Number(p.precio_venta), 0);

  return {
    totalCosto: Math.round(totalCosto * 100) / 100,
    totalVenta: Math.round(totalVenta * 100) / 100,
  };
};

module.exports = {
  createMovement,
  listMovementsByProduct,
  getLowStockProductsSafe,
  getInventoryValue,
};
