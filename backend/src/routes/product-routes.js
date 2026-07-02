'use strict';

const { Router } = require('express');
const { z } = require('zod');
const productController = require('../controllers/product-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = Router();

// Esquema para crear producto (HU-01, RN-09, RN-10)
const createProductSchema = z.object({
  sku: z.string().min(1, 'El SKU es requerido').max(50),
  nombre: z.string().min(1, 'El nombre es requerido').max(150),
  categoria: z.string().max(80).optional(),
  descripcion: z.string().optional(),
  precioVenta: z
    .number({ invalid_type_error: 'El precio de venta debe ser un número' })
    .positive('El precio de venta debe ser mayor a 0'), // RN-09
  costo: z
    .number({ invalid_type_error: 'El costo debe ser un número' })
    .nonnegative('El costo no puede ser negativo')
    .default(0),
  stockActual: z.number().int().nonnegative().default(0),
  stockMinimo: z.number().int().nonnegative().default(0),
});

// Esquema para actualizar producto (todos los campos opcionales)
const updateProductSchema = z.object({
  nombre: z.string().min(1).max(150).optional(),
  categoria: z.string().max(80).optional(),
  descripcion: z.string().optional(),
  precioVenta: z.number().positive('El precio de venta debe ser mayor a 0').optional(),
  costo: z.number().nonnegative().optional(),
  stockMinimo: z.number().int().nonnegative().optional(),
});

// GET /api/productos?search=&categoria= — Cualquier usuario autenticado (HU-04)
router.get('/', authenticate, productController.searchProducts);

// GET /api/productos/categorias — Cualquier usuario autenticado (HU-05)
router.get('/categorias', authenticate, productController.getCategories);

// GET /api/productos/:id — Cualquier usuario autenticado
router.get('/:id', authenticate, productController.getProductById);

// POST /api/productos — Solo administradores (HU-01)
router.post('/', authenticate, requireRole('administrador'), validate(createProductSchema), productController.createProduct);

// PUT /api/productos/:id — Solo administradores (HU-03)
router.put('/:id', authenticate, requireRole('administrador'), validate(updateProductSchema), productController.updateProduct);

// PATCH /api/productos/:id/desactivar — Solo administradores (HU-03)
router.patch('/:id/desactivar', authenticate, requireRole('administrador'), productController.deactivateProduct);

module.exports = router;
