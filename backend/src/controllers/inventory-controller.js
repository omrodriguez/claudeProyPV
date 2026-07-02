'use strict';

const inventoryModel = require('../models/inventory-model');
const productModel = require('../models/product-model');
const { logAudit } = require('../utils/audit-log');

// POST /api/inventario/entradas
// Registra la entrada de mercancía y actualiza el stock (HU-13)
const registerEntry = async (req, res) => {
  try {
    const { idProducto, cantidad, proveedor, costoUnitario, comentario } = req.body;
    const userId = req.user.id;

    const producto = await productModel.findById(idProducto);
    if (!producto || !producto.activo) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado o inactivo' });
    }

    const nuevoStock = producto.stock_actual + cantidad;

    // Actualizar el stock del producto
    await productModel.updateStock(idProducto, nuevoStock);

    // Registrar el movimiento de entrada en la bitácora (RT-05)
    const movimiento = await inventoryModel.createMovement({
      productId: idProducto,
      userId,
      tipoMovimiento: 'entrada_compra',
      cantidad,
      stockResultante: nuevoStock,
      proveedor,
      costoUnitario,
      comentario,
    });

    return res.status(201).json({ success: true, data: movimiento });
  } catch (err) {
    console.error('[inventory-controller] registerEntry:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// POST /api/inventario/ajustes
// Ajuste manual de stock (merma, error de conteo, robo). Motivo obligatorio (HU-14, RN-05)
const registerAdjustment = async (req, res) => {
  try {
    const { idProducto, cantidad, motivo, comentario } = req.body;
    const userId = req.user.id;

    const producto = await productModel.findById(idProducto);
    if (!producto || !producto.activo) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado o inactivo' });
    }

    const nuevoStock = producto.stock_actual + cantidad; // cantidad puede ser negativa

    // Proteger contra stock negativo (RN-03)
    if (nuevoStock < 0) {
      return res.status(400).json({
        success: false,
        error: `El ajuste dejaría el stock en ${nuevoStock}. El stock no puede ser negativo`,
      });
    }

    // Guardar valores antes del ajuste para auditoría
    const stockAntes = producto.stock_actual;

    // Actualizar el stock
    await productModel.updateStock(idProducto, nuevoStock);

    // Registrar el movimiento de ajuste en la bitácora (RN-05, RT-05)
    const movimiento = await inventoryModel.createMovement({
      productId: idProducto,
      userId,
      tipoMovimiento: 'ajuste_manual',
      cantidad,
      stockResultante: nuevoStock,
      motivo,
      comentario,
    });

    // Auditoría del ajuste manual (RT-06)
    await logAudit({
      userId,
      action: 'ajuste_inventario',
      table: 'productos',
      recordId: idProducto,
      before: { stock_actual: stockAntes },
      after: { stock_actual: nuevoStock, motivo },
    });

    return res.status(201).json({ success: true, data: movimiento });
  } catch (err) {
    console.error('[inventory-controller] registerAdjustment:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/inventario/alertas
// Lista productos activos con stock igual o por debajo del mínimo (HU-15)
const getLowStockAlerts = async (req, res) => {
  try {
    const productos = await inventoryModel.getLowStockProductsSafe();
    return res.status(200).json({ success: true, data: productos });
  } catch (err) {
    console.error('[inventory-controller] getLowStockAlerts:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/inventario/productos/:id/movimientos
// Historial de movimientos de un producto ordenado por fecha descendente (HU-16)
const getMovementHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const producto = await productModel.findById(id);
    if (!producto) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }

    const movimientos = await inventoryModel.listMovementsByProduct(id);
    return res.status(200).json({ success: true, data: movimientos });
  } catch (err) {
    console.error('[inventory-controller] getMovementHistory:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = { registerEntry, registerAdjustment, getLowStockAlerts, getMovementHistory };
