'use strict';

// Redondea un número a dos decimales para evitar errores de punto flotante en montos monetarios
// Ejemplo: roundMoney(0.1 + 0.2) => 0.30, no 0.30000000000000004
const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

// Suma un arreglo de valores monetarios de forma segura
const sumMoney = (values) => values.reduce((acc, v) => roundMoney(acc + Number(v)), 0);

module.exports = { roundMoney, sumMoney };
