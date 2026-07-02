'use strict';

const { Router } = require('express');
const { z } = require('zod');
const inventoryController = require('../controllers/inventory-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = Router();

// Motivos permitidos para ajustes manuales (RN-05)
const MOTIVOS_AJUSTE = ['merma', 'robo', 'error_conteo', 'otro'];

// Esquema para entrada de mercancía (HU-13)
const entrySchema = z.object({
  idProducto: z.number().int().positive('El ID de producto es requerido'),
  cantidad: z.number().int().positive('La cantidad debe ser un entero positivo'),
  proveedor: z.string().min(1, 'El proveedor es requerido').max(150),
  costoUnitario: z.number().nonnegative('El costo unitario no puede ser negativo'),
  comentario: z.string().optional(),
});

// Esquema para ajuste manual de inventario (HU-14, RN-05)
const adjustmentSchema = z.object({
  idProducto: z.number().int().positive('El ID de producto es requerido'),
  cantidad: z
    .number()
    .int()
    .refine((v) => v !== 0, { message: 'La cantidad del ajuste no puede ser cero' }),
  motivo: z
    .string()
    .min(1, 'El motivo del ajuste es obligatorio') // RN-05: siempre requerido
    .refine((v) => MOTIVOS_AJUSTE.includes(v) || v.length >= 3, {
      message: `El motivo debe ser uno de: ${MOTIVOS_AJUSTE.join(', ')} o un texto descriptivo`,
    }),
  comentario: z.string().optional(),
});

// POST /api/inventario/entradas — Solo administradores (HU-13)
router.post('/entradas', authenticate, requireRole('administrador'), validate(entrySchema), inventoryController.registerEntry);

// POST /api/inventario/ajustes — Solo administradores (HU-14)
router.post('/ajustes', authenticate, requireRole('administrador'), validate(adjustmentSchema), inventoryController.registerAdjustment);

// GET /api/inventario/alertas — Solo administradores (HU-15)
router.get('/alertas', authenticate, requireRole('administrador'), inventoryController.getLowStockAlerts);

// GET /api/inventario/productos/:id/movimientos — Solo administradores (HU-16)
router.get('/productos/:id/movimientos', authenticate, requireRole('administrador'), inventoryController.getMovementHistory);

module.exports = router;
