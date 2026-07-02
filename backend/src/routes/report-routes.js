'use strict';

const { Router } = require('express');
const reportController = require('../controllers/report-controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

const router = Router();

// GET /api/reportes/ventas?desde=&hasta= — Solo administradores (spec §7)
router.get('/ventas', authenticate, requireRole('administrador'), reportController.getSalesReport);

// GET /api/reportes/inventario — Solo administradores (spec §7)
router.get('/inventario', authenticate, requireRole('administrador'), reportController.getInventoryReport);

module.exports = router;
