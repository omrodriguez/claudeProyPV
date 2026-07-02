'use strict';

// Pruebas de integración para src/controllers/sale-controller.js
// Se mockean todos los modelos y utilidades con dependencias externas
// para que las pruebas corran sin conexión a Supabase.
//
// Escenarios cubiertos (spec.md sección 4):
//   HU-06: Stock insuficiente al agregar producto a la venta
//   HU-06: Cálculo correcto de subtotal y total
//   HU-07: Pago mixto registrado correctamente
//   HU-08: Cálculo del cambio en efectivo
//   HU-08: Pago insuficiente rechazado
//   RN-01: Producto con stock 0 no puede venderse
//   RN-02: Venta rechazada sin turno de caja abierto
//   RN-04: Descuento sin autorización de administrador rechazado

// ── Mocks de módulos externos ─────────────────────────────────────────────────
jest.mock('../src/models/sale-model');
jest.mock('../src/models/product-model');
jest.mock('../src/models/cash-register-model');
jest.mock('../src/models/inventory-model');
jest.mock('../src/models/user-model');
jest.mock('../src/utils/audit-log');

const saleModel        = require('../src/models/sale-model');
const productModel     = require('../src/models/product-model');
const cashRegisterModel = require('../src/models/cash-register-model');
const inventoryModel   = require('../src/models/inventory-model');
const userModel        = require('../src/models/user-model');
const { logAudit }     = require('../src/utils/audit-log');

const { createSale, cancelSale } = require('../src/controllers/sale-controller');

// ── Helpers para simular req y res de Express ─────────────────────────────────

// Crea un objeto req mínimo con los campos que usa el controlador
const makeReq = (body = {}, params = {}, user = { id: 'uuid-cajero-1', rol: 'cajero' }) => ({
  body,
  params,
  user,
});

// Crea un objeto res que captura el status y el JSON devuelto
const makeRes = () => {
  const res = {};
  // Cada método devuelve res para permitir encadenamiento: res.status(400).json(...)
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

// ── Datos de prueba reutilizables ─────────────────────────────────────────────
const TURNO_ABIERTO = {
  id_corte: 1,
  id_usuario: 'uuid-cajero-1',
  estado: 'abierto',
  fondo_inicial: 500,
  total_ventas_efectivo: 0,
  total_ventas_tarjeta: 0,
};

const PRODUCTO_CON_STOCK = {
  id_producto: 10,
  nombre: 'Collar Luna Plateado',
  sku: 'COL-001',
  precio_venta: '85.00',
  stock_actual: 5,
  activo: true,
};

const PRODUCTO_SIN_STOCK = {
  id_producto: 11,
  nombre: 'Aretes Plumas',
  sku: 'ARE-001',
  precio_venta: '45.00',
  stock_actual: 0,
  activo: true,
};

const PRODUCTO_STOCK_BAJO = {
  id_producto: 12,
  nombre: 'Pulsera Coral',
  sku: 'PUL-001',
  precio_venta: '60.00',
  stock_actual: 2,
  activo: true,
};

// ── Suite: validación de stock (RN-01, HU-06) ─────────────────────────────────
describe('createSale — validación de stock', () => {
  // Configuración común: siempre hay turno abierto para esta suite
  beforeEach(() => {
    cashRegisterModel.findOpenByUser.mockResolvedValue(TURNO_ABIERTO);
    logAudit.mockResolvedValue(undefined);
  });

  // Escenario spec.md: "Intento de agregar producto sin stock suficiente"
  // Given: producto con stock_actual = 0
  // When: cajero intenta vender 1 unidad
  // Then: responde 400 con mensaje de stock insuficiente
  test('RN-01: producto con stock 0 devuelve 400 y mensaje de stock insuficiente', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_SIN_STOCK);

    const req = makeReq({
      items: [{ idProducto: 11, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: expect.stringContaining('Stock insuficiente'),
    }));
    // Verificar que el mensaje incluye el nombre del producto y el stock real
    const respuesta = res.json.mock.calls[0][0];
    expect(respuesta.error).toContain('Aretes Plumas');
    expect(respuesta.error).toContain('0 unidades disponibles');
  });

  // Escenario: cantidad solicitada supera el stock disponible (no es cero)
  // Given: producto con stock_actual = 2
  // When: cajero solicita 5 unidades
  // Then: responde 400 con stock insuficiente
  test('RN-01: cantidad solicitada mayor al stock disponible devuelve 400', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_STOCK_BAJO); // stock = 2

    const req = makeReq({
      items: [{ idProducto: 12, cantidad: 5 }],
      metodoPago: 'efectivo',
      montoEfectivo: 500,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: expect.stringContaining('Stock insuficiente'),
    }));
  });

  // Escenario: producto no existe en el catálogo
  // Given: idProducto que no existe en la base de datos
  // When: cajero intenta venderlo
  // Then: responde 404
  test('HU-06: producto no encontrado devuelve 404', async () => {
    productModel.findById.mockResolvedValue(null);

    const req = makeReq({
      items: [{ idProducto: 999, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  // Escenario: producto existe pero está inactivo (baja lógica)
  test('HU-06: producto inactivo devuelve 404', async () => {
    productModel.findById.mockResolvedValue({ ...PRODUCTO_CON_STOCK, activo: false });

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});

// ── Suite: cálculo de totales y cambio (HU-06, HU-07, HU-08, RT-04) ──────────
describe('createSale — cálculo de totales y cambio', () => {
  beforeEach(() => {
    cashRegisterModel.findOpenByUser.mockResolvedValue(TURNO_ABIERTO);
    cashRegisterModel.accumulateSale.mockResolvedValue(TURNO_ABIERTO);
    inventoryModel.createMovement.mockResolvedValue({ id_movimiento: 1 });
    productModel.updateStock.mockResolvedValue({ id_producto: 10, stock_actual: 4 });
    logAudit.mockResolvedValue(undefined);
  });

  // Escenario: pago en efectivo con cambio exacto
  // Given: 1 producto × $85.00, monto recibido $100
  // When: se registra la venta
  // Then: total = $85.00, cambio = $15.00
  test('HU-08: calcula cambio exacto en pago de efectivo ($100 sobre total de $85)', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK); // precio $85.00

    const ventaCreada = {
      id_venta: 42,
      total: 85.00,
      cambio: 15.00,
      estado: 'finalizada',
    };
    saleModel.createSale.mockResolvedValue(ventaCreada);

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
      montoTarjeta: 0,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    // Verificar que el controlador responde 201
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
    }));

    // Verificar que createSale fue llamado con el total y cambio correctos (RT-04)
    expect(saleModel.createSale).toHaveBeenCalledWith(expect.objectContaining({
      subtotal: 85.00,
      total: 85.00,
      cambio: 15.00,
      descuento: 0,
      metodoPago: 'efectivo',
    }));
  });

  // Escenario: múltiples productos — subtotal acumulado sin error de punto flotante
  // Given: 2 productos con precios que acumulan error de punto flotante si se usa float crudo
  // When: se registra la venta
  // Then: el subtotal es exactamente correcto (RT-04)
  test('RT-04: suma de precios múltiples sin error de punto flotante', async () => {
    // Producto A: 3 × $45.50 = $136.50
    // Producto B: 2 × $30.25 = $60.50
    // Subtotal esperado: $197.00 (exacto)
    const productoA = { id_producto: 1, nombre: 'Arete A', sku: 'A1', precio_venta: '45.50', stock_actual: 10, activo: true };
    const productoB = { id_producto: 2, nombre: 'Pulsera B', sku: 'B1', precio_venta: '30.25', stock_actual: 10, activo: true };

    productModel.findById
      .mockResolvedValueOnce(productoA)
      .mockResolvedValueOnce(productoB);

    saleModel.createSale.mockResolvedValue({ id_venta: 43, total: 197.00, cambio: 3.00, estado: 'finalizada' });

    const req = makeReq({
      items: [
        { idProducto: 1, cantidad: 3 },
        { idProducto: 2, cantidad: 2 },
      ],
      metodoPago: 'efectivo',
      montoEfectivo: 200,
      montoTarjeta: 0,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(saleModel.createSale).toHaveBeenCalledWith(expect.objectContaining({
      subtotal: 197.00,
      total: 197.00,
      cambio: 3.00,
    }));
  });

  // Escenario: pago con tarjeta — cambio debe ser 0
  // Given: total $85.00, pago con tarjeta $85.00
  // When: se registra la venta
  // Then: cambio = 0
  test('HU-07: pago con tarjeta genera cambio de $0.00', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK);
    saleModel.createSale.mockResolvedValue({ id_venta: 44, total: 85.00, cambio: 0, estado: 'finalizada' });

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'tarjeta',
      montoEfectivo: 0,
      montoTarjeta: 85,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(saleModel.createSale).toHaveBeenCalledWith(expect.objectContaining({
      cambio: 0,
      metodoPago: 'tarjeta',
    }));
  });

  // Escenario: pago mixto (efectivo + tarjeta)
  // Given: total $200, pago $100 efectivo + $100 tarjeta
  // When: se registra la venta
  // Then: la venta se crea con ambos montos registrados por separado
  test('HU-07: pago mixto registra ambos montos por separado', async () => {
    const producto200 = { ...PRODUCTO_CON_STOCK, precio_venta: '200.00' };
    productModel.findById.mockResolvedValue(producto200);
    saleModel.createSale.mockResolvedValue({ id_venta: 45, total: 200.00, cambio: 0, estado: 'finalizada' });

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'mixto',
      montoEfectivo: 100,
      montoTarjeta: 100,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(saleModel.createSale).toHaveBeenCalledWith(expect.objectContaining({
      metodoPago: 'mixto',
      montoEfectivo: 100,
      montoTarjeta: 100,
    }));
  });

  // Escenario: pago insuficiente (HU-08)
  // Given: total $85.00, monto pagado $50
  // When: cajero intenta finalizar la venta
  // Then: responde 400 con "El monto pagado es menor al total"
  test('HU-08: pago insuficiente devuelve 400', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK); // precio $85

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 50,  // insuficiente: $50 < $85
      montoTarjeta: 0,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: 'El monto pagado es menor al total de la venta',
    }));
    // Verificar que NO se intentó persistir la venta
    expect(saleModel.createSale).not.toHaveBeenCalled();
  });

  // Escenario: descuento con autorización de administrador (RN-04)
  // Given: descuento de $10, con ID de admin válido
  // When: se registra la venta
  // Then: el total se reduce correctamente y se guarda el ID del autorizador
  test('RN-04: descuento autorizado por administrador reduce el total correctamente', async () => {
    productModel.findById
      .mockResolvedValue(PRODUCTO_CON_STOCK)       // producto de la venta
      //.mockResolvedValueOnce({ id: 'uuid-admin', rol: 'administrador' }); // admin que autoriza

    userModel.findById.mockResolvedValue({ id: 'uuid-admin', rol: 'administrador' });
    saleModel.createSale.mockResolvedValue({ id_venta: 46, total: 75.00, cambio: 25.00, estado: 'finalizada' });

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],  // subtotal $85
      metodoPago: 'efectivo',
      montoEfectivo: 100,
      montoTarjeta: 0,
      descuento: 10,            // descuento de $10 → total $75
      userAuthDescuento: 99,    // ID del administrador autorizador
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(saleModel.createSale).toHaveBeenCalledWith(expect.objectContaining({
      subtotal: 85.00,
      descuento: 10.00,
      total: 75.00,
      cambio: 25.00,
    }));
  });

  // Escenario: descuento sin autorización (RN-04)
  // Given: descuento de $10 pero sin userAuthDescuento
  // When: se intenta registrar
  // Then: responde 400 exigiendo el ID del administrador
  test('RN-04: descuento sin ID de administrador autorizador devuelve 400', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK);

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
      descuento: 10,
      userAuthDescuento: null,  // falta la autorización
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: 'Se requiere el ID del administrador que autorizó el descuento',
    }));
    expect(saleModel.createSale).not.toHaveBeenCalled();
  });

  // Escenario: descuento autorizado por alguien que NO es administrador (RN-04)
  test('RN-04: descuento autorizado por cajero devuelve 400', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK);
    userModel.findById.mockResolvedValue({ id: 'uuid-cajero-2', rol: 'cajero' }); // no es admin

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
      descuento: 10,
      userAuthDescuento: 55,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: 'El usuario que autorizó el descuento no es administrador',
    }));
  });

  // Escenario: venta exitosa descuenta el stock del producto (HU-12)
  test('HU-12: venta exitosa actualiza el stock del producto', async () => {
    productModel.findById.mockResolvedValue(PRODUCTO_CON_STOCK); // stock = 5
    saleModel.createSale.mockResolvedValue({ id_venta: 47, total: 85.00, cambio: 15.00, estado: 'finalizada' });

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 2 }], // comprar 2 unidades
      metodoPago: 'efectivo',
      montoEfectivo: 200,
      descuento: 0,
    });
    const res = makeRes();

    await createSale(req, res);

    // Verificar que se llamó a updateStock con el nuevo stock (5 - 2 = 3)
    expect(productModel.updateStock).toHaveBeenCalledWith(10, 3);
    // Verificar que se registró el movimiento de inventario tipo salida_venta
    expect(inventoryModel.createMovement).toHaveBeenCalledWith(expect.objectContaining({
      tipoMovimiento: 'salida_venta',
      cantidad: -2,
      stockResultante: 3,
    }));
  });
});

// ── Suite: turno de caja (RN-02) ─────────────────────────────────────────────
describe('createSale — turno de caja requerido (RN-02)', () => {
  test('RN-02: sin turno abierto devuelve 409', async () => {
    // Sin turno activo
    cashRegisterModel.findOpenByUser.mockResolvedValue(null);

    const req = makeReq({
      items: [{ idProducto: 10, cantidad: 1 }],
      metodoPago: 'efectivo',
      montoEfectivo: 100,
    });
    const res = makeRes();

    await createSale(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: expect.stringContaining('turno de caja abierto'),
    }));
    // La búsqueda de productos no debe haber ocurrido
    expect(productModel.findById).not.toHaveBeenCalled();
    expect(saleModel.createSale).not.toHaveBeenCalled();
  });
});

// ── Suite: cancelación de venta (HU-09) ──────────────────────────────────────
describe('cancelSale', () => {
  test('HU-09: cancela correctamente una venta finalizada', async () => {
    saleModel.findById.mockResolvedValue({ id_venta: 10, estado: 'finalizada' });
    saleModel.updateStatus.mockResolvedValue({ id_venta: 10, estado: 'cancelada' });
    logAudit.mockResolvedValue(undefined);

    const req = makeReq({}, { id: '10' });
    const res = makeRes();

    await cancelSale(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(saleModel.updateStatus).toHaveBeenCalledWith('10', 'cancelada');
  });

  test('HU-09: intentar cancelar venta ya cancelada devuelve 409', async () => {
    saleModel.findById.mockResolvedValue({ id_venta: 10, estado: 'cancelada' });

    const req = makeReq({}, { id: '10' });
    const res = makeRes();

    await cancelSale(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(saleModel.updateStatus).not.toHaveBeenCalled();
  });

  test('HU-09: intentar cancelar venta inexistente devuelve 404', async () => {
    saleModel.findById.mockResolvedValue(null);

    const req = makeReq({}, { id: '999' });
    const res = makeRes();

    await cancelSale(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
