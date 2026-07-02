'use strict';

const express = require('express');
const cors    = require('cors');

// Carga y validación de variables de entorno (debe ser lo primero)
require('./config/env');

// Importación de routers
const userRoutes          = require('./routes/user-routes');
const productRoutes       = require('./routes/product-routes');
const cashRegisterRoutes  = require('./routes/cash-register-routes');
const saleRoutes          = require('./routes/sale-routes');
const inventoryRoutes     = require('./routes/inventory-routes');
const reportRoutes        = require('./routes/report-routes');

// Documentación Swagger/OpenAPI
const { setupSwagger } = require('./docs/swagger-setup');

const app = express();

// ── Middlewares globales ──────────────────────────────────────────────────────
app.use(express.json());
app.use(cors());

// ── Documentación (se monta antes de las rutas para no interferir) ────────────
setupSwagger(app);

// ── Endpoint de salud (sin autenticación) ────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

// ── Registro de rutas por módulo ─────────────────────────────────────────────
app.use('/api/usuarios',    userRoutes);
app.use('/api/productos',   productRoutes);
app.use('/api/corte-caja',  cashRegisterRoutes);
app.use('/api/ventas',      saleRoutes);
app.use('/api/inventario',  inventoryRoutes);
app.use('/api/reportes',    reportRoutes);

// ── Manejo de rutas no encontradas ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// ── Middleware centralizado de errores (debe ir al final) ────────────────────
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error('[app] Error no controlado:', err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? 'Error interno del servidor' : err.message,
  });
});

module.exports = app;
