'use strict';

// Pruebas unitarias para src/utils/currency.js
// No requieren mocks porque las funciones son puras (sin dependencias externas).
// Cubren la restricción técnica RT-04: precisión decimal en montos monetarios.

const { roundMoney, sumMoney } = require('../src/utils/currency');

describe('currency — roundMoney', () => {
  // Caso base: valor sin decimales
  test('devuelve el mismo entero cuando no hay decimales', () => {
    expect(roundMoney(100)).toBe(100);
  });

  // Caso base: dos decimales exactos
  test('devuelve exactamente dos decimales cuando ya son exactos', () => {
    expect(roundMoney(12.50)).toBe(12.50);
  });

  // Caso crítico RT-04: error clásico de punto flotante en JS
  test('corrige el error de punto flotante 0.1 + 0.2', () => {
    // Sin roundMoney: 0.1 + 0.2 = 0.30000000000000004
    expect(roundMoney(0.1 + 0.2)).toBe(0.30);
  });

  // Caso crítico RT-04: precio con centavos reales del negocio
  test('redondea correctamente montos con tres o más decimales', () => {
    expect(roundMoney(85.999)).toBe(86.00);
    expect(roundMoney(99.994)).toBe(99.99);
    expect(roundMoney(99.995)).toBe(100.00);
  });

  // Cambio en efectivo: resultado exacto (HU-08)
  test('calcula cambio exacto: $300 pagados sobre total de $230', () => {
    const total = 230;
    const pagado = 300;
    expect(roundMoney(pagado - total)).toBe(70.00);
  });

  // Valores negativos (diferencias en corte de caja)
  test('maneja valores negativos (faltante de caja)', () => {
    expect(roundMoney(-50.5)).toBe(-50.50);
  });

  // Valor cero
  test('devuelve 0 cuando el valor es 0', () => {
    expect(roundMoney(0)).toBe(0);
  });

  // Strings numéricos (los valores de Supabase a veces llegan como string)
  test('acepta strings numéricos y los convierte correctamente', () => {
    expect(roundMoney('85.00')).toBe(85.00);
    expect(roundMoney('0.1')).toBe(0.10);
  });
});

describe('currency — sumMoney', () => {
  // Caso base: suma de líneas de detalle de venta
  test('suma correctamente un arreglo de precios sin error de punto flotante', () => {
    // Escenario: carrito con 3 productos
    // Arete Plumas: 2 × $45.50 = $91.00
    // Collar Luna:  1 × $85.00 = $85.00
    // Pulsera Coral: 3 × $30.00 = $90.00
    // Total esperado: $266.00
    const lineas = [91.00, 85.00, 90.00];
    expect(sumMoney(lineas)).toBe(266.00);
  });

  // Arreglo vacío
  test('devuelve 0 para un arreglo vacío', () => {
    expect(sumMoney([])).toBe(0);
  });

  // Un solo elemento
  test('devuelve el mismo valor para un arreglo de un elemento', () => {
    expect(sumMoney([150.75])).toBe(150.75);
  });

  // Precisión acumulada: caso real con múltiples decimales
  test('acumula sin perder precisión en sumas múltiples', () => {
    // 10 productos de $0.10 cada uno deben sumar exactamente $1.00
    const diez = Array(10).fill(0.10);
    expect(sumMoney(diez)).toBe(1.00);
  });

  // Suma con string numérico (compatibilidad con Supabase NUMERIC)
  test('acepta valores como strings numéricos dentro del arreglo', () => {
    expect(sumMoney(['100.50', '49.50'])).toBe(150.00);
  });
});
