'use strict';

const saleModel = require('../models/sale-model');
const productModel = require('../models/product-model');
const cashRegisterModel = require('../models/cash-register-model');
const inventoryModel = require('../models/inventory-model');
const userModel = require('../models/user-model');
const { roundMoney, sumMoney } = require('../utils/currency');
const { logAudit } = require('../utils/audit-log');

// POST /api/ventas
// Registra una venta completa: valida stock, calcula totales y descuenta inventario (HU-06 a HU-08)
const createSale = async (req, res) => {
  try {
    const { items, metodoPago, montoEfectivo, montoTarjeta, descuento, userAuthDescuento } = req.body;
    const userId = req.user.id;

    // Verificar que el usuario tiene un turno de caja abierto (RN-02)
    const turno = await cashRegisterModel.findOpenByUser(userId);
    if (!turno) {
      return res.status(409).json({
        success: false,
        error: 'No hay un turno de caja abierto. Abra un turno antes de registrar ventas',
      });
    }

    // Validar stock disponible para cada producto (RN-01)
    const enrichedItems = [];
    for (const item of items) {
      const producto = await productModel.findById(item.idProducto);
      if (!producto || !producto.activo) {
        return res.status(404).json({
          success: false,
          error: `Producto con ID ${item.idProducto} no encontrado o inactivo`,
        });
      }
      if (producto.stock_actual < item.cantidad) {
        return res.status(400).json({
          success: false,
          error: `Stock insuficiente para "${producto.nombre}": ${producto.stock_actual} unidades disponibles`,
        });
      }
      enrichedItems.push({ ...item, producto, precioUnitario: producto.precio_venta });
    }

    // Calcular subtotal y total con precisión decimal (RT-04)
    const subtotal = sumMoney(
      enrichedItems.map((i) => roundMoney(Number(i.producto.precio_venta) * i.cantidad))
    );
    const descuentoAplicado = roundMoney(Number(descuento) || 0);
    const total = roundMoney(subtotal - descuentoAplicado);

    // Validar que el descuento tiene autorización de un administrador (RN-04)
    if (descuentoAplicado > 0) {
      if (!userAuthDescuento) {
        return res.status(400).json({
          success: false,
          error: 'Se requiere el ID del administrador que autorizó el descuento',
        });
      }
      const adminUser = await userModel.findById(userAuthDescuento);
      if (!adminUser || adminUser.rol !== 'administrador') {
        return res.status(400).json({
          success: false,
          error: 'El usuario que autorizó el descuento no es administrador',
        });
      }
    }

    // Validar que el pago cubre el total (HU-08)
    const totalPagado = roundMoney(Number(montoEfectivo || 0) + Number(montoTarjeta || 0));
    if (totalPagado < total) {
      return res.status(400).json({
        success: false,
        error: 'El monto pagado es menor al total de la venta',
      });
    }

    // Calcular el cambio (HU-08)
    const cambio = metodoPago === 'efectivo' ? roundMoney(totalPagado - total) : 0;

    // Preparar líneas de detalle con subtotal por línea
    const saleItems = enrichedItems.map((i) => ({
      idProducto: i.idProducto,
      cantidad: i.cantidad,
      precioUnitario: i.producto.precio_venta,
      descuentoUnitario: 0,
      subtotal: roundMoney(Number(i.producto.precio_venta) * i.cantidad),
    }));

    // Persistir la venta y su detalle
    const venta = await saleModel.createSale({
      corteId: turno.id_corte,
      userId,
      subtotal,
      descuento: descuentoAplicado,
      total,
      metodoPago,
      montoEfectivo: Number(montoEfectivo || 0),
      montoTarjeta: Number(montoTarjeta || 0),
      cambio,
      userAuthDescuento: userAuthDescuento || null,
      items: saleItems,
    });

    // Descontar stock y registrar movimiento de inventario por cada producto (HU-12)
    for (const item of enrichedItems) {
      const nuevoStock = item.producto.stock_actual - item.cantidad;
      await productModel.updateStock(item.idProducto, nuevoStock);
      await inventoryModel.createMovement({
        productId: item.idProducto,
        userId,
        ventaId: venta.id_venta,
        tipoMovimiento: 'salida_venta',
        cantidad: -item.cantidad,
        stockResultante: nuevoStock,
      });
    }

    // Acumular los totales en el turno de caja
    await cashRegisterModel.accumulateSale(turno.id_corte, {
      metodoPago,
      montoEfectivo: Number(montoEfectivo || 0),
      montoTarjeta: Number(montoTarjeta || 0),
    });

    return res.status(201).json({
      success: true,
      data: { ...venta, cambio, total },
    });
  } catch (err) {
    console.error('[sale-controller] createSale:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// PATCH /api/ventas/:id/cancelar
// Cancela una venta en curso (sin haber finalizado pago). No afecta inventario (HU-09)
const cancelSale = async (req, res) => {
  try {
    const { id } = req.params;

    const venta = await saleModel.findById(id);
    if (!venta) {
      return res.status(404).json({ success: false, error: 'Venta no encontrada' });
    }

    if (venta.estado !== 'finalizada') {
      return res.status(409).json({
        success: false,
        error: 'Solo se pueden cancelar ventas con estado "finalizada"',
      });
    }

    const cancelada = await saleModel.updateStatus(id, 'cancelada');

    // Registrar auditoría de la cancelación (RT-06)
    await logAudit({
      userId: req.user.id,
      action: 'cancelar_venta',
      table: 'ventas',
      recordId: id,
      before: { estado: 'finalizada' },
      after: { estado: 'cancelada' },
    });

    return res.status(200).json({ success: true, data: cancelada });
  } catch (err) {
    console.error('[sale-controller] cancelSale:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// POST /api/ventas/:id/devolucion
// Procesa una devolución total o parcial, reintegrando el stock (HU-10)
const refundSale = async (req, res) => {
  try {
    const { id } = req.params;
    const { items } = req.body; // items: [{ idProducto, cantidad }]
    const userId = req.user.id;

    const ventaOriginal = await saleModel.findById(id);
    if (!ventaOriginal) {
      return res.status(404).json({ success: false, error: 'Venta no encontrada' });
    }

    if (ventaOriginal.estado !== 'finalizada') {
      return res.status(409).json({
        success: false,
        error: 'Solo se pueden devolver ventas con estado "finalizada"',
      });
    }

    // Verificar que cada producto a devolver estaba en la venta original
    const turno = await cashRegisterModel.findOpenByUser(userId);
    if (!turno) {
      return res.status(409).json({
        success: false,
        error: 'No hay un turno de caja abierto para registrar la devolución',
      });
    }

    const refundItems = [];
    let totalDevolucion = 0;

    for (const item of items) {
      // Buscar el producto en el detalle de la venta original
      const lineaOriginal = ventaOriginal.detalle_venta.find(
        (d) => d.id_producto === item.idProducto
      );
      if (!lineaOriginal) {
        return res.status(400).json({
          success: false,
          error: `El producto ID ${item.idProducto} no estaba en la venta original`,
        });
      }
      if (item.cantidad > lineaOriginal.cantidad) {
        return res.status(400).json({
          success: false,
          error: `La cantidad a devolver de producto ID ${item.idProducto} supera la vendida`,
        });
      }

      const subtotalLinea = roundMoney(Number(lineaOriginal.precio_unitario) * item.cantidad);
      totalDevolucion = roundMoney(totalDevolucion + subtotalLinea);

      refundItems.push({
        idProducto: item.idProducto,
        cantidad: item.cantidad,
        precioUnitario: lineaOriginal.precio_unitario,
        subtotal: subtotalLinea,
      });
    }

    // Determinar si fue devolución total o parcial
    const esTotal =
      items.length === ventaOriginal.detalle_venta.length &&
      items.every((i) => {
        const original = ventaOriginal.detalle_venta.find((d) => d.id_producto === i.idProducto);
        return original && original.cantidad === i.cantidad;
      });

    // Crear la venta de devolución
    const devolucion = await saleModel.createRefund({
      ventaOriginalId: ventaOriginal.id_venta,
      userId,
      corteId: turno.id_corte,
      items: refundItems,
      total: totalDevolucion,
      metodoPago: ventaOriginal.metodo_pago,
    });

    // Marcar la venta original como devuelta (total o parcialmente)
    await saleModel.updateStatus(id, esTotal ? 'devuelta' : 'devuelta_parcial');

    // Reintegrar el stock de cada producto devuelto y registrar movimiento (HU-10)
    for (const item of refundItems) {
      const producto = await productModel.findById(item.idProducto);
      const nuevoStock = producto.stock_actual + item.cantidad;
      await productModel.updateStock(item.idProducto, nuevoStock);
      await inventoryModel.createMovement({
        productId: item.idProducto,
        userId,
        ventaId: devolucion.id_venta,
        tipoMovimiento: 'devolucion',
        cantidad: item.cantidad,
        stockResultante: nuevoStock,
        motivo: esTotal ? 'devolucion_total' : 'devolucion_parcial',
      });
    }

    // Auditoría de la devolución (RT-06)
    await logAudit({
      userId,
      action: esTotal ? 'devolucion_total' : 'devolucion_parcial',
      table: 'ventas',
      recordId: id,
      before: { estado: 'finalizada' },
      after: { estado: esTotal ? 'devuelta' : 'devuelta_parcial', idDevolucion: devolucion.id_venta },
    });

    return res.status(200).json({ success: true, data: devolucion });
  } catch (err) {
    console.error('[sale-controller] refundSale:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/ventas/:id/ticket
// Devuelve la estructura de datos del ticket para impresión (HU-11)
const getTicket = async (req, res) => {
  try {
    const venta = await saleModel.findById(req.params.id);
    if (!venta) {
      return res.status(404).json({ success: false, error: 'Venta no encontrada' });
    }

    const ticket = {
      folio: venta.id_venta,
      fecha: venta.fecha_venta,
      lineas: venta.detalle_venta.map((d) => ({
        sku: d.productos?.sku,
        nombre: d.productos?.nombre,
        cantidad: d.cantidad,
        precioUnitario: Number(d.precio_unitario),
        subtotal: Number(d.subtotal),
      })),
      subtotal: Number(venta.subtotal),
      descuento: Number(venta.descuento),
      total: Number(venta.total),
      metodoPago: venta.metodo_pago,
      montoEfectivo: Number(venta.monto_efectivo),
      montoTarjeta: Number(venta.monto_tarjeta),
      cambio: Number(venta.cambio),
      estado: venta.estado,
    };

    return res.status(200).json({ success: true, data: ticket });
  } catch (err) {
    console.error('[sale-controller] getTicket:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/ventas?corteId=&estado=&desde=&hasta=
// Lista ventas con filtros opcionales (HU-19 soporte)
const listSales = async (req, res) => {
  try {
    const { corteId, estado, desde, hasta } = req.query;
    const ventas = await saleModel.listSales({ corteId, estado, desde, hasta });
    return res.status(200).json({ success: true, data: ventas });
  } catch (err) {
    console.error('[sale-controller] listSales:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = { createSale, cancelSale, refundSale, getTicket, listSales };
