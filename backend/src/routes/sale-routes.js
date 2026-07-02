'use strict';

const { Router } = require('express');
const { z } = require('zod');
const saleController = require('../controllers/sale-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = Router();

// Esquema para línea individual de una venta
const saleItemSchema = z.object({
  idProducto: z.number().int().positive('El ID de producto debe ser un entero positivo'),
  cantidad: z.number().int().positive('La cantidad debe ser al menos 1'), // RN-01
});

// Esquema para crear una venta completa (HU-06, HU-07)
const createSaleSchema = z
  .object({
    items: z.array(saleItemSchema).min(1, 'La venta debe tener al menos un producto'),
    metodoPago: z.enum(['efectivo', 'tarjeta', 'mixto'], {
      errorMap: () => ({ message: 'El método de pago debe ser: efectivo, tarjeta o mixto' }),
    }),
    montoEfectivo: z.number().nonnegative().default(0),
    montoTarjeta: z.number().nonnegative().default(0),
    descuento: z.number().nonnegative().default(0),
    userAuthDescuento: z.number().int().positive().optional().nullable(),
  })
  .refine(
    (data) => {
      // Si hay descuento, debe venir quién lo autorizó
      if (data.descuento > 0 && !data.userAuthDescuento) return false;
      return true;
    },
    { message: 'Se requiere el ID del administrador que autorizó el descuento' }
  );

// Esquema para devolución (HU-10)
const refundSchema = z.object({
  items: z
    .array(
      z.object({
        idProducto: z.number().int().positive(),
        cantidad: z.number().int().positive(),
      })
    )
    .min(1, 'Debe indicar al menos un producto a devolver'),
});

// GET /api/ventas — Cualquier usuario autenticado con filtros opcionales
router.get('/', authenticate, saleController.listSales);

// GET /api/ventas/:id/ticket — Cualquier usuario autenticado (HU-11)
router.get('/:id/ticket', authenticate, saleController.getTicket);

// POST /api/ventas — Cualquier usuario autenticado (HU-06 a HU-08)
router.post('/', authenticate, validate(createSaleSchema), saleController.createSale);

// PATCH /api/ventas/:id/cancelar — Solo administradores (HU-09, RN-04)
router.patch('/:id/cancelar', authenticate, requireRole('administrador'), saleController.cancelSale);

// POST /api/ventas/:id/devolucion — Solo administradores (HU-10, RN-04)
router.post('/:id/devolucion', authenticate, requireRole('administrador'), validate(refundSchema), saleController.refundSale);

module.exports = router;
