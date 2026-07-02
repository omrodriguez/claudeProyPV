'use strict';

// Pruebas de integración para src/controllers/cash-register-controller.js
// Se mockea el modelo de corte de caja para evitar conexión a Supabase.
//
// Escenarios cubiertos (spec.md sección 4):
//   HU-17: Apertura exitosa de turno
//   HU-17: Intento de apertura con turno ya abierto (error 409)
//   HU-18: Corte sin diferencia
//   HU-18: Corte con faltante — comentario obligatorio
//   HU-18: Corte con faltante — rechaza cierre sin comentario
//   HU-18: Corte con sobrante — no bloquea el cierre
//   HU-19: Reporte desglosado por método de pago
//   RN-06: No se puede cerrar sin conteo físico

jest.mock('../src/models/cash-register-model');

const cashRegisterModel = require('../src/models/cash-register-model');
const { openShift, closeShift, getReport } = require('../src/controllers/cash-register-controller');

// ── Helpers ───────────────────────────────────────────────────────────────────
const makeReq = (body = {}, params = {}, user = { id: 'uuid-cajero-1', rol: 'cajero' }) => ({
  body, params, user,
});

const makeRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

// ── Datos de prueba ───────────────────────────────────────────────────────────
const TURNO_ABIERTO = {
  id_corte: 1,
  id_usuario: 'uuid-cajero-1',
  estado: 'abierto',
  fondo_inicial: '500.00',
  total_ventas_efectivo: '1200.00',
  total_ventas_tarjeta: '0.00',
  total_ventas_mixto: '0.00',
  total_efectivo_esperado: null,
  total_efectivo_contado: null,
  diferencia: null,
  comentario_diferencia: null,
  fecha_apertura: '2026-07-01T10:00:00Z',
  fecha_cierre: null,
};

const TURNO_CERRADO = {
  ...TURNO_ABIERTO,
  estado: 'cerrado',
  total_efectivo_esperado: '1700.00',
  total_efectivo_contado: '1700.00',
  diferencia: '0.00',
  fecha_cierre: '2026-07-01T18:00:00Z',
};

// ── Suite: apertura de turno (HU-17) ─────────────────────────────────────────
describe('openShift — apertura de turno (HU-17)', () => {
  // Escenario: apertura exitosa
  // Given: cajero sin turno abierto, fondo inicial de $500
  // When: registra un fondo inicial de $500 y confirma la apertura
  // Then: el sistema crea un nuevo turno con estado "abierto"
  test('HU-17: apertura exitosa devuelve 201 con el turno creado', async () => {
    // Sin turno previo abierto
    cashRegisterModel.findOpenByUser.mockResolvedValue(null);
    cashRegisterModel.createShift.mockResolvedValue({ ...TURNO_ABIERTO });

    const req = makeReq({ fondoInicial: 500 });
    const res = makeRes();

    await openShift(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: expect.objectContaining({ estado: 'abierto' }),
    }));
    expect(cashRegisterModel.createShift).toHaveBeenCalledWith({
      userId: 'uuid-cajero-1',
      fondoInicial: 500,
    });
  });

  // Escenario: intento de apertura con turno ya abierto
  // Given: cajero que ya tiene un turno abierto
  // When: intenta abrir un nuevo turno
  // Then: el sistema lo impide y muestra el mensaje correspondiente
  test('HU-17: turno ya abierto devuelve 409 con mensaje descriptivo', async () => {
    // Ya existe un turno abierto para este usuario
    cashRegisterModel.findOpenByUser.mockResolvedValue(TURNO_ABIERTO);

    const req = makeReq({ fondoInicial: 200 });
    const res = makeRes();

    await openShift(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: 'Ya existe un turno abierto, debe cerrarlo primero',
    }));
    // Verificar que no se intentó crear un segundo turno
    expect(cashRegisterModel.createShift).not.toHaveBeenCalled();
  });

  // Escenario: fondo inicial de $0 es válido (turno sin efectivo inicial)
  test('HU-17: fondo inicial de $0 es aceptado', async () => {
    cashRegisterModel.findOpenByUser.mockResolvedValue(null);
    cashRegisterModel.createShift.mockResolvedValue({ ...TURNO_ABIERTO, fondo_inicial: '0.00' });

    const req = makeReq({ fondoInicial: 0 });
    const res = makeRes();

    await openShift(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(cashRegisterModel.createShift).toHaveBeenCalledWith({ userId: 'uuid-cajero-1', fondoInicial: 0 });
  });
});

// ── Suite: cierre y corte de caja (HU-18, RN-06) ─────────────────────────────
describe('closeShift — cierre de turno (HU-18, RN-06)', () => {
  // Escenario: corte sin diferencia
  // Given: turno con fondo $500 y ventas en efectivo $1200 → esperado $1700
  // When: cajero cuenta físicamente $1700
  // Then: diferencia = $0, turno se cierra correctamente
  test('HU-18: corte sin diferencia — cierre exitoso con diferencia $0', async () => {
    cashRegisterModel.findById.mockResolvedValue(TURNO_ABIERTO);
    cashRegisterModel.closeShift.mockResolvedValue({ ...TURNO_CERRADO });

    const req = makeReq({ totalEfectivoContado: 1700 }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    // Verificar que se calculó la diferencia correcta (1700 - 1700 = 0)
    expect(cashRegisterModel.closeShift).toHaveBeenCalledWith('1', expect.objectContaining({
      totalEfectivoEsperado: 1700.00,
      totalEfectivoContado: 1700.00,
      diferencia: 0,
    }));
  });

  // Escenario: corte con faltante — comentario obligatorio provisto
  // Given: esperado $1700, contado $1650 → faltante $50
  // When: cajero registra $1650 con comentario de explicación
  // Then: corte cerrado con diferencia -$50 y comentario guardado
  test('HU-18: corte con faltante y comentario — cierre exitoso', async () => {
    cashRegisterModel.findById.mockResolvedValue(TURNO_ABIERTO);
    cashRegisterModel.closeShift.mockResolvedValue({
      ...TURNO_CERRADO,
      total_efectivo_contado: '1650.00',
      diferencia: '-50.00',
      comentario_diferencia: 'Se extraviaron $50 durante el turno',
    });

    const req = makeReq({
      totalEfectivoContado: 1650,
      comentarioDiferencia: 'Se extraviaron $50 durante el turno',
    }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(cashRegisterModel.closeShift).toHaveBeenCalledWith('1', expect.objectContaining({
      totalEfectivoEsperado: 1700.00,
      totalEfectivoContado: 1650.00,
      diferencia: -50.00,
      comentarioDiferencia: 'Se extraviaron $50 durante el turno',
    }));
  });

  // Escenario: corte con faltante sin comentario — RECHAZADO (RN-06)
  // Given: esperado $1700, contado $1650 → faltante $50
  // When: cajero NO proporciona comentario
  // Then: sistema rechaza el cierre con 400
  test('HU-18 / RN-06: faltante sin comentario devuelve 400', async () => {
    cashRegisterModel.findById.mockResolvedValue(TURNO_ABIERTO);

    const req = makeReq({
      totalEfectivoContado: 1650,
      // Sin comentarioDiferencia
    }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      error: expect.stringContaining('faltante'),
    }));
    // El turno NO debe haber sido cerrado
    expect(cashRegisterModel.closeShift).not.toHaveBeenCalled();
  });

  // Escenario: faltante con comentario vacío (solo espacios) — RECHAZADO
  test('HU-18: comentario con solo espacios es rechazado como si fuera vacío', async () => {
    cashRegisterModel.findById.mockResolvedValue(TURNO_ABIERTO);

    const req = makeReq({
      totalEfectivoContado: 1650,
      comentarioDiferencia: '   ', // solo espacios
    }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(cashRegisterModel.closeShift).not.toHaveBeenCalled();
  });

  // Escenario: corte con sobrante — NO bloquea el cierre
  // Given: esperado $1700, contado $1730 → sobrante $30
  // When: cajero registra $1730 sin comentario
  // Then: corte cerrado con diferencia +$30, sin error
  test('HU-18: sobrante cierra correctamente sin requerir comentario', async () => {
    cashRegisterModel.findById.mockResolvedValue(TURNO_ABIERTO);
    cashRegisterModel.closeShift.mockResolvedValue({
      ...TURNO_CERRADO,
      total_efectivo_contado: '1730.00',
      diferencia: '30.00',
    });

    const req = makeReq({ totalEfectivoContado: 1730 }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(cashRegisterModel.closeShift).toHaveBeenCalledWith('1', expect.objectContaining({
      diferencia: 30.00,
    }));
  });

  // Escenario: intento de cerrar un turno que ya está cerrado
  test('HU-18: turno ya cerrado devuelve 409', async () => {
    cashRegisterModel.findById.mockResolvedValue({ ...TURNO_ABIERTO, estado: 'cerrado' });

    const req = makeReq({ totalEfectivoContado: 1700 }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(cashRegisterModel.closeShift).not.toHaveBeenCalled();
  });

  // Escenario: turno no encontrado
  test('closeShift devuelve 404 si el turno no existe', async () => {
    cashRegisterModel.findById.mockResolvedValue(null);

    const req = makeReq({ totalEfectivoContado: 1700 }, { id: '999' });
    const res = makeRes();

    await closeShift(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // Verificación de cálculo: efectivo esperado = fondo_inicial + total_ventas_efectivo
  test('HU-18: efectivo esperado se calcula como fondo_inicial + total_ventas_efectivo', async () => {
    // Turno con fondo $300 y ventas en efectivo $900 → esperado $1200
    const turnoDistinto = {
      ...TURNO_ABIERTO,
      fondo_inicial: '300.00',
      total_ventas_efectivo: '900.00',
    };
    cashRegisterModel.findById.mockResolvedValue(turnoDistinto);
    cashRegisterModel.closeShift.mockResolvedValue({ ...TURNO_CERRADO });

    const req = makeReq({ totalEfectivoContado: 1200 }, { id: '1' });
    const res = makeRes();

    await closeShift(req, res);

    expect(cashRegisterModel.closeShift).toHaveBeenCalledWith('1', expect.objectContaining({
      totalEfectivoEsperado: 1200.00,  // 300 + 900
      totalEfectivoContado: 1200.00,
      diferencia: 0,
    }));
  });
});

// ── Suite: reporte de turno (HU-19) ──────────────────────────────────────────
describe('getReport — reporte de corte (HU-19)', () => {
  // Escenario: reporte desglosado por método de pago
  // Given: turno cerrado con ventas en efectivo, tarjeta y mixto
  // When: administrador solicita el reporte
  // Then: respuesta incluye el desglose por cada método de pago
  test('HU-19: reporte incluye desglose correcto por método de pago', async () => {
    const turnoConDesglose = {
      ...TURNO_CERRADO,
      total_ventas_efectivo: '800.00',
      total_ventas_tarjeta: '300.00',
      total_ventas_mixto: '100.00',
      total_efectivo_esperado: '1300.00',
      total_efectivo_contado: '1300.00',
      diferencia: '0.00',
    };
    cashRegisterModel.findById.mockResolvedValue(turnoConDesglose);

    const req = makeReq({}, { id: '1' });
    const res = makeRes();

    await getReport(req, res);

    expect(res.status).toHaveBeenCalledWith(200);

    const reporte = res.json.mock.calls[0][0].data;
    // Verificar desglose por método de pago
    expect(reporte.desglosePorMetodoPago).toEqual({
      efectivo: 800.00,
      tarjeta: 300.00,
      mixto: 100.00,
    });
    // Verificar totales
    expect(reporte.totalEfectivoEsperado).toBe(1300.00);
    expect(reporte.totalEfectivoContado).toBe(1300.00);
    expect(reporte.diferencia).toBe(0);
    expect(reporte.fondoInicial).toBe(500.00);
  });

  // Escenario: reporte de turno con faltante muestra diferencia negativa
  test('HU-19: reporte con faltante muestra diferencia negativa', async () => {
    cashRegisterModel.findById.mockResolvedValue({
      ...TURNO_CERRADO,
      total_efectivo_contado: '1650.00',
      diferencia: '-50.00',
      comentario_diferencia: 'Error de cambio',
    });

    const req = makeReq({}, { id: '1' });
    const res = makeRes();

    await getReport(req, res);

    const reporte = res.json.mock.calls[0][0].data;
    expect(reporte.diferencia).toBe(-50.00);
    expect(reporte.comentarioDiferencia).toBe('Error de cambio');
  });

  // Escenario: reporte de turno inexistente
  test('getReport devuelve 404 si el turno no existe', async () => {
    cashRegisterModel.findById.mockResolvedValue(null);

    const req = makeReq({}, { id: '999' });
    const res = makeRes();

    await getReport(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // Escenario: turno aún abierto — el reporte calcula el esperado en vuelo
  test('HU-19: turno aún abierto calcula efectivo esperado en el reporte', async () => {
    // Turno sin cerrar: total_efectivo_esperado es null
    cashRegisterModel.findById.mockResolvedValue({
      ...TURNO_ABIERTO, // fondo $500 + ventas $1200 → esperado $1700
      total_efectivo_esperado: null,
      total_efectivo_contado: null,
      diferencia: null,
    });

    const req = makeReq({}, { id: '1' });
    const res = makeRes();

    await getReport(req, res);

    const reporte = res.json.mock.calls[0][0].data;
    // El controlador debe calcular el esperado cuando es null
    expect(reporte.totalEfectivoEsperado).toBe(1700.00); // 500 + 1200
    expect(reporte.totalEfectivoContado).toBeNull();
    expect(reporte.diferencia).toBeNull();
  });
});
