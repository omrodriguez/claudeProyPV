'use strict';

const productModel = require('../models/product-model');
const { logAudit } = require('../utils/audit-log');

// POST /api/productos
// Crea un producto nuevo; valida que el SKU no exista antes de insertar (RN-10)
const createProduct = async (req, res) => {
  try {
    const { sku, nombre, categoria, descripcion, precioVenta, costo, stockActual, stockMinimo } = req.body;

    // Verificar SKU duplicado (RN-10)
    const existing = await productModel.findBySku(sku);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'El SKU ya existe, ingrese uno diferente',
      });
    }

    const producto = await productModel.createProduct({
      sku,
      nombre,
      categoria: categoria || null,
      descripcion: descripcion || null,
      precio_venta: precioVenta,
      costo,
      stock_actual: stockActual || 0,
      stock_minimo: stockMinimo || 0,
    });

    return res.status(201).json({ success: true, data: producto });
  } catch (err) {
    console.error('[product-controller] createProduct:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/productos?search=&categoria=
// Busca productos activos por nombre, SKU o categoría (HU-04)
const searchProducts = async (req, res) => {
  try {
    const { search, categoria } = req.query;
    const productos = await productModel.searchProducts({ search, categoria });
    return res.status(200).json({ success: true, data: productos });
  } catch (err) {
    console.error('[product-controller] searchProducts:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/productos/categorias
// Devuelve las categorías existentes en el catálogo activo (HU-05)
const getCategories = async (req, res) => {
  try {
    const categorias = await productModel.listCategories();
    return res.status(200).json({ success: true, data: categorias });
  } catch (err) {
    console.error('[product-controller] getCategories:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/productos/:id
// Obtiene el detalle de un producto por su ID
const getProductById = async (req, res) => {
  try {
    const producto = await productModel.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    return res.status(200).json({ success: true, data: producto });
  } catch (err) {
    console.error('[product-controller] getProductById:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// PUT /api/productos/:id
// Actualiza los campos de un producto; registra auditoría si cambia el precio (RT-06)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, categoria, descripcion, precioVenta, costo, stockMinimo } = req.body;

    // Obtener valores actuales para la auditoría
    const before = await productModel.findById(id);
    if (!before) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }

    const updated = await productModel.updateProduct(id, {
      nombre,
      categoria,
      descripcion,
      precio_venta: precioVenta,
      costo,
      stock_minimo: stockMinimo,
    });

    // Registrar auditoría si el precio de venta cambió (RT-06)
    if (precioVenta !== undefined && Number(precioVenta) !== Number(before.precio_venta)) {
      await logAudit({
        userId: req.user.id,
        action: 'cambio_precio',
        table: 'productos',
        recordId: id,
        before: { precio_venta: before.precio_venta },
        after: { precio_venta: precioVenta },
      });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    console.error('[product-controller] updateProduct:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// PATCH /api/productos/:id/desactivar
// Desactiva un producto (baja lógica, sin borrar el historial de ventas) (HU-03)
const deactivateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const before = await productModel.findById(id);
    if (!before) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }

    if (!before.activo) {
      return res.status(409).json({ success: false, error: 'El producto ya está desactivado' });
    }

    const updated = await productModel.deactivateProduct(id);
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    console.error('[product-controller] deactivateProduct:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = {
  createProduct,
  searchProducts,
  getCategories,
  getProductById,
  updateProduct,
  deactivateProduct,
};
