'use strict';

const { Router } = require('express');
const { z } = require('zod');
const userController = require('../controllers/user-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = Router();

// Esquema de validación para login (HU-21)
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

// Esquema de validación para crear usuario (HU-22)
const createUserSchema = z.object({
  nombreUsuario: z.string().min(3, 'El nombre de usuario debe tener al menos 3 caracteres'),
  nombreCompleto: z.string().min(3, 'El nombre completo es requerido'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rol: z.enum(['cajero', 'administrador'], {
    errorMap: () => ({ message: 'El rol debe ser "cajero" o "administrador"' }),
  }),
});

// POST /api/usuarios/login — Acceso público (sin autenticación)
router.post('/login', validate(loginSchema), userController.login);

// GET /api/usuarios/me — Cualquier usuario autenticado puede ver su propio perfil
router.get('/me', authenticate, userController.getMe);

// GET /api/usuarios — Solo administradores
router.get('/', authenticate, requireRole('administrador'), userController.listUsers);

// POST /api/usuarios — Solo administradores (HU-22, RN-04)
router.post('/', authenticate, requireRole('administrador'), validate(createUserSchema), userController.createUser);

module.exports = router;
