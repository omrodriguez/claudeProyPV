'use strict';

const { Router } = require('express');
const { z } = require('zod');
const cashRegisterController = require('../controllers/cash-register-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = Router();

// Esquema para apertura de turno (HU-17)
const openShiftSchema = z.object({
  fondoInicial: z
    .number({ invalid_type_error: 'El fondo inicial debe ser un número' })
    .nonnegative('El fondo inicial no puede ser negativo'),
});

// Esquema para cierre de turno con arqueo (HU-18, RN-06)
const closeShiftSchema = z.object({
  totalEfectivoContado: z
    .number({ invalid_type_error: 'El total contado debe ser un número' })
    .nonnegative('El total contado no puede ser negativo'),
  // El comentario es opcional en el esquema; la obligatoriedad si hay faltante se valida en el controlador
  comentarioDiferencia: z.string().optional(),
});

// GET /api/corte-caja — Solo administradores, historial (HU-20)
router.get('/', authenticate, requireRole('administrador'), cashRegisterController.listShifts);

// POST /api/corte-caja/abrir — Cualquier usuario autenticado (HU-17)
router.post('/abrir', authenticate, validate(openShiftSchema), cashRegisterController.openShift);

// POST /api/corte-caja/:id/cerrar — Cualquier usuario autenticado (HU-18)
router.post('/:id/cerrar', authenticate, validate(closeShiftSchema), cashRegisterController.closeShift);

// GET /api/corte-caja/:id/reporte — Solo administradores (HU-19)
router.get('/:id/reporte', authenticate, requireRole('administrador'), cashRegisterController.getReport);

module.exports = router;
