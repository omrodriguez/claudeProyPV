'use strict';

const supabase = require('../config/supabase-client');
const inventoryModel = require('../models/inventory-model');
const { roundMoney } = require('../utils/currency');

// GET /api/reportes/ventas?desde=&hasta=
// Reporte de ventas: total, número de tickets, ticket promedio y producto más vendido (spec §7)
const getSalesReport = async (req, res) => {
  try {
    const { desde, hasta } = req.query;

    // Obtener ventas finalizadas en el rango (excluyendo canceladas y devoluciones)
    let query = supabase
      .from('ventas')
      .select(`
        id_venta, total,
        detalle_venta ( id_producto, cantidad, productos ( nombre, sku ) )
      `)
      .eq('estado', 'finalizada');

    if (desde) query = query.gte('fecha_venta', desde);
    if (hasta) query = query.lte('fecha_venta', hasta);

    const { data: ventas, error } = await query;
    if (error) throw new Error(error.message);

    if (ventas.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalVentas: 0,
          numeroTickets: 0,
          ticketPromedio: 0,
          productoMasVendido: null,
        },
      });
    }

    // Calcular totales
    const totalVentas = roundMoney(ventas.reduce((acc, v) => acc + Number(v.total), 0));
    const numeroTickets = ventas.length;
    const ticketPromedio = roundMoney(totalVentas / numeroTickets);

    // Calcular el producto más vendido por cantidad total de unidades
    const cantidadPorProducto = {};
    ventas.forEach((v) => {
      v.detalle_venta.forEach((d) => {
        const key = d.id_producto;
        if (!cantidadPorProducto[key]) {
          cantidadPorProducto[key] = {
            idProducto: d.id_producto,
            nombre: d.productos?.nombre,
            sku: d.productos?.sku,
            cantidadTotal: 0,
          };
        }
        cantidadPorProducto[key].cantidadTotal += d.cantidad;
      });
    });

    const productoMasVendido = Object.values(cantidadPorProducto).sort(
      (a, b) => b.cantidadTotal - a.cantidadTotal
    )[0] || null;

    return res.status(200).json({
      success: true,
      data: { totalVentas, numeroTickets, ticketPromedio, productoMasVendido },
    });
  } catch (err) {
    console.error('[report-controller] getSalesReport:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/reportes/inventario
// Reporte de inventario: stock por producto, valor total a costo y a precio venta, alertas (spec §7)
const getInventoryReport = async (req, res) => {
  try {
    // Obtener todos los productos activos con su stock
    const { data: productos, error } = await supabase
      .from('productos')
      .select('id_producto, sku, nombre, categoria, stock_actual, stock_minimo, costo, precio_venta')
      .eq('activo', true)
      .order('nombre');

    if (error) throw new Error(error.message);

    // Valor total del inventario
    const { totalCosto, totalVenta } = await inventoryModel.getInventoryValue();

    // Productos bajo el mínimo de stock (HU-15)
    const productosStockBajo = productos.filter((p) => p.stock_actual <= p.stock_minimo);

    return res.status(200).json({
      success: true,
      data: {
        productos,
        productosStockBajo,
        valorInventario: {
          totalCosto,
          totalVenta,
        },
      },
    });
  } catch (err) {
    console.error('[report-controller] getInventoryReport:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = { getSalesReport, getInventoryReport };
