'use strict';

const swaggerUi         = require('swagger-ui-express');
const swaggerDefinition = require('./swagger');

/**
 * Registra la UI de Swagger en la aplicación Express.
 *
 * Llama a esta función en app.js ANTES de registrar las rutas de la API:
 *
 *   const { setupSwagger } = require('./docs/swagger-setup');
 *   setupSwagger(app);
 *   app.use('/api/usuarios', userRoutes);
 *   // ...
 *
 * La documentación queda disponible en: http://localhost:4000/api-docs
 */
const setupSwagger = (app) => {
  const options = {
    // Opciones de swagger-ui-express
    swaggerOptions: {
      // Persistir la autorización entre recargas de la UI
      persistAuthorization: true,
      // Expandir las operaciones por defecto
      docExpansion: 'list',
      // Mostrar el filtro de búsqueda por endpoint
      filter: true,
      // Ordenar endpoints: 'alpha' | 'method' | (sin orden)
      operationsSorter: 'alpha',
    },
    customCss: `
      .swagger-ui .topbar { background-color: #3730a3; }
      .swagger-ui .topbar .link { display: none; }
      .swagger-ui .info .title { color: #3730a3; }
    `,
    customSiteTitle: 'POS Bisutería — API Docs',
    // Favicon personalizado (opcional)
    // customfavIcon: '/favicon.ico',
  };

  // Montar la UI en /api-docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDefinition, options));

  // Exponer el JSON de la especificación en /api-docs.json para importar en Postman / Insomnia
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerDefinition);
  });

  console.log('[swagger] Documentación disponible en http://localhost:' + (process.env.PORT || 4000) + '/api-docs');
};

module.exports = { setupSwagger };
