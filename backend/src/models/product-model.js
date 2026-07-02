'use strict';

const supabase = require('../config/supabase-client');

// Inserta un nuevo producto en la base de datos
const createProduct = async (productData) => {
  const { data, error } = await supabase
    .from('productos')
    .insert(productData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Obtiene un producto por su ID
const findById = async (id) => {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('id_producto', id)
    .single();

  if (error) return null;
  return data;
};

// Obtiene un producto por SKU (para validar duplicados)
const findBySku = async (sku) => {
  const { data, error } = await supabase
    .from('productos')
    .select('id_producto, sku')
    .eq('sku', sku)
    .single();

  if (error) return null;
  return data;
};

// Busca productos activos por nombre parcial, SKU parcial o categoría exacta
const searchProducts = async ({ search, categoria } = {}) => {
  let query = supabase
    .from('productos')
    .select('id_producto, sku, nombre, categoria, precio_venta, stock_actual, stock_minimo, activo')
    .eq('activo', true)
    .order('nombre');

  if (search) {
    // Búsqueda insensible a mayúsculas en nombre o SKU
    query = query.or(`nombre.ilike.%${search}%,sku.ilike.%${search}%`);
  }

  if (categoria) {
    query = query.eq('categoria', categoria);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

// Devuelve todas las categorías distintas del catálogo activo
const listCategories = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select('categoria')
    .eq('activo', true)
    .not('categoria', 'is', null)
    .order('categoria');

  if (error) throw error;

  // Eliminar duplicados y devolver la lista limpia
  const unique = [...new Set(data.map((r) => r.categoria))];
  return unique;
};

// Actualiza los campos editables de un producto
const updateProduct = async (id, fields) => {
  const { data, error } = await supabase
    .from('productos')
    .update({ ...fields, fecha_actualizacion: new Date().toISOString() })
    .eq('id_producto', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Desactiva un producto (baja lógica: activo = false)
const deactivateProduct = async (id) => {
  const { data, error } = await supabase
    .from('productos')
    .update({ activo: false, fecha_actualizacion: new Date().toISOString() })
    .eq('id_producto', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Actualiza el stock de un producto directamente (usado por servicios de venta e inventario)
const updateStock = async (id, newStock) => {
  const { data, error } = await supabase
    .from('productos')
    .update({ stock_actual: newStock, fecha_actualizacion: new Date().toISOString() })
    .eq('id_producto', id)
    .select('id_producto, stock_actual')
    .single();

  if (error) throw error;
  return data;
};

module.exports = {
  createProduct,
  findById,
  findBySku,
  searchProducts,
  listCategories,
  updateProduct,
  deactivateProduct,
  updateStock,
};
