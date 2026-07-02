'use strict';

/**
 * Definición OpenAPI 3.0 completa para el sistema POS de Bisutería
 * ITH Sistema y Computación
 *
 * Este archivo exporta el objeto de especificación que consume swagger-ui-express.
 * Se mantiene como JS (no YAML) para que los ejemplos de UUID y fechas
 * sean fáciles de generar dinámicamente si se desea en el futuro.
 */

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'POS Bisutería — API REST',
    version: '1.0.0',
    description: `
API del Sistema de Punto de Venta para bisutería desarrollado por **ITH Sistema y Computación**.

### Autenticación
Todos los endpoints (excepto \`POST /api/usuarios/login\` y \`GET /api/health\`) requieren un
header de autorización con el JWT obtenido en el login:

\`\`\`
Authorization: Bearer <token>
\`\`\`

### Roles
| Rol | Acceso |
|---|---|
| \`cajero\` | Ventas, corte de caja propio, consulta de productos |
| \`administrador\` | Acceso completo: catálogo, inventario, reportes, usuarios, devoluciones |

### Formato de respuestas
Todas las respuestas siguen la misma envolvente:

**Éxito:** \`{ "success": true, "data": <payload> }\`

**Error:** \`{ "success": false, "error": "Mensaje descriptivo" }\`

### Códigos de error comunes
| Código | Significado |
|---|---|
| 400 | Datos inválidos o regla de negocio violada |
| 401 | Token ausente, inválido o expirado |
| 403 | Rol insuficiente para la operación |
| 404 | Recurso no encontrado |
| 409 | Conflicto de estado (SKU duplicado, turno ya abierto, etc.) |
| 500 | Error interno del servidor |
    `,
    contact: {
      name: 'ITH Sistema y Computación',
    },
  },
  servers: [
    { url: 'http://localhost:4000/api', description: 'Servidor de desarrollo' },
    { url: 'https://tu-dominio.com/api', description: 'Servidor de producción' },
  ],

  // ── Componentes reutilizables ────────────────────────────────────────────────
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT obtenido en POST /api/usuarios/login',
      },
    },

    schemas: {
      // Envolventes de respuesta
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { description: 'Payload de la respuesta (varía por endpoint)' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string', example: 'Mensaje descriptivo del error' },
        },
      },

      // Entidades del dominio
      Usuario: {
        type: 'object',
        properties: {
          id_usuario:      { type: 'string', format: 'uuid', example: '329d4135-13ba-4789-ab69-d3969a9e697b' },
          nombre_usuario:  { type: 'string', example: 'admin' },
          nombre_completo: { type: 'string', example: 'Administrador Principal' },
          rol:             { type: 'string', enum: ['cajero', 'administrador'] },
          activo:          { type: 'boolean', example: true },
          fecha_creacion:  { type: 'string', format: 'date-time', example: '2026-07-01T16:56:17Z' },
        },
      },

      Producto: {
        type: 'object',
        properties: {
          id_producto:         { type: 'integer', example: 1 },
          sku:                 { type: 'string', example: 'COL-001' },
          nombre:              { type: 'string', example: 'Collar Luna Plateado' },
          categoria:           { type: 'string', example: 'collares', nullable: true },
          descripcion:         { type: 'string', example: 'Collar de acero inoxidable con dije de luna', nullable: true },
          precio_venta:        { type: 'number', format: 'decimal', example: 85.00 },
          costo:               { type: 'number', format: 'decimal', example: 30.00 },
          stock_actual:        { type: 'integer', example: 15 },
          stock_minimo:        { type: 'integer', example: 5 },
          activo:              { type: 'boolean', example: true },
          fecha_creacion:      { type: 'string', format: 'date-time' },
          fecha_actualizacion: { type: 'string', format: 'date-time' },
        },
      },

      LineaVenta: {
        type: 'object',
        properties: {
          id_detalle:        { type: 'integer', example: 10 },
          id_venta:          { type: 'integer', example: 5 },
          id_producto:       { type: 'integer', example: 1 },
          cantidad:          { type: 'integer', example: 2 },
          precio_unitario:   { type: 'number', format: 'decimal', example: 85.00 },
          descuento_unitario:{ type: 'number', format: 'decimal', example: 0 },
          subtotal:          { type: 'number', format: 'decimal', example: 170.00 },
        },
      },

      Venta: {
        type: 'object',
        properties: {
          id_venta:                     { type: 'integer', example: 5 },
          id_corte_caja:                { type: 'integer', example: 3 },
          id_usuario:                   { type: 'string', format: 'uuid' },
          fecha_venta:                  { type: 'string', format: 'date-time', example: '2026-07-01T14:22:00Z' },
          subtotal:                     { type: 'number', format: 'decimal', example: 170.00 },
          descuento:                    { type: 'number', format: 'decimal', example: 0 },
          total:                        { type: 'number', format: 'decimal', example: 170.00 },
          metodo_pago:                  { type: 'string', enum: ['efectivo', 'tarjeta', 'mixto'] },
          monto_efectivo:               { type: 'number', format: 'decimal', example: 200.00 },
          monto_tarjeta:                { type: 'number', format: 'decimal', example: 0 },
          cambio:                       { type: 'number', format: 'decimal', example: 30.00 },
          estado:                       { type: 'string', enum: ['finalizada', 'cancelada', 'devuelta', 'devuelta_parcial'] },
          id_usuario_autorizo_descuento:{ type: 'string', format: 'uuid', nullable: true },
          id_venta_original:            { type: 'integer', nullable: true },
        },
      },

      Ticket: {
        type: 'object',
        properties: {
          folio:        { type: 'integer', example: 5 },
          fecha:        { type: 'string', format: 'date-time', example: '2026-07-01T14:22:00Z' },
          lineas: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                sku:            { type: 'string', example: 'COL-001' },
                nombre:         { type: 'string', example: 'Collar Luna Plateado' },
                cantidad:       { type: 'integer', example: 2 },
                precioUnitario: { type: 'number', example: 85.00 },
                subtotal:       { type: 'number', example: 170.00 },
              },
            },
          },
          subtotal:     { type: 'number', example: 170.00 },
          descuento:    { type: 'number', example: 0 },
          total:        { type: 'number', example: 170.00 },
          metodoPago:   { type: 'string', example: 'efectivo' },
          montoEfectivo:{ type: 'number', example: 200.00 },
          montoTarjeta: { type: 'number', example: 0 },
          cambio:       { type: 'number', example: 30.00 },
          estado:       { type: 'string', example: 'finalizada' },
        },
      },

      CorteCaja: {
        type: 'object',
        properties: {
          id_corte:                  { type: 'integer', example: 3 },
          id_usuario:                { type: 'string', format: 'uuid' },
          estado:                    { type: 'string', enum: ['abierto', 'cerrado'] },
          fondo_inicial:             { type: 'number', format: 'decimal', example: 500.00 },
          total_ventas_efectivo:     { type: 'number', format: 'decimal', example: 1200.00 },
          total_ventas_tarjeta:      { type: 'number', format: 'decimal', example: 300.00 },
          total_ventas_mixto:        { type: 'number', format: 'decimal', example: 0 },
          total_efectivo_esperado:   { type: 'number', format: 'decimal', example: 1700.00, nullable: true },
          total_efectivo_contado:    { type: 'number', format: 'decimal', example: 1700.00, nullable: true },
          diferencia:                { type: 'number', format: 'decimal', example: 0, nullable: true },
          comentario_diferencia:     { type: 'string', nullable: true },
          fecha_apertura:            { type: 'string', format: 'date-time', example: '2026-07-01T09:00:00Z' },
          fecha_cierre:              { type: 'string', format: 'date-time', nullable: true },
        },
      },

      ReporteCorteCaja: {
        type: 'object',
        properties: {
          idCorte:       { type: 'integer', example: 3 },
          estado:        { type: 'string', example: 'cerrado' },
          fechaApertura: { type: 'string', format: 'date-time' },
          fechaCierre:   { type: 'string', format: 'date-time', nullable: true },
          fondoInicial:  { type: 'number', example: 500.00 },
          desglosePorMetodoPago: {
            type: 'object',
            properties: {
              efectivo: { type: 'number', example: 1200.00 },
              tarjeta:  { type: 'number', example: 300.00 },
              mixto:    { type: 'number', example: 0 },
            },
          },
          totalEfectivoEsperado: { type: 'number', example: 1700.00 },
          totalEfectivoContado:  { type: 'number', example: 1700.00, nullable: true },
          diferencia:            { type: 'number', example: 0, nullable: true },
          comentarioDiferencia:  { type: 'string', nullable: true },
        },
      },

      MovimientoInventario: {
        type: 'object',
        properties: {
          id_movimiento:   { type: 'integer', example: 42 },
          id_producto:     { type: 'integer', example: 1 },
          id_usuario:      { type: 'string', format: 'uuid' },
          id_venta:        { type: 'integer', nullable: true },
          tipo_movimiento: { type: 'string', enum: ['entrada_compra', 'salida_venta', 'devolucion', 'ajuste_manual'] },
          cantidad:        { type: 'integer', example: -2, description: 'Positivo = entrada, negativo = salida' },
          stock_resultante:{ type: 'integer', example: 13 },
          motivo:          { type: 'string', nullable: true, example: 'merma' },
          proveedor:       { type: 'string', nullable: true, example: 'Bisutería Mayorista S.A.' },
          costo_unitario:  { type: 'number', nullable: true, example: 28.00 },
          comentario:      { type: 'string', nullable: true },
          fecha_movimiento:{ type: 'string', format: 'date-time' },
        },
      },
    },

    // Respuestas de error reutilizables
    responses: {
      Unauthorized: {
        description: 'Token ausente, inválido o expirado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, error: 'Token inválido o expirado' },
          },
        },
      },
      Forbidden: {
        description: 'El rol del usuario no tiene permiso para esta operación',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, error: 'No tiene permisos para esta acción' },
          },
        },
      },
      NotFound: {
        description: 'Recurso no encontrado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, error: 'Recurso no encontrado' },
          },
        },
      },
      InternalError: {
        description: 'Error interno del servidor',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: { success: false, error: 'Error interno del servidor' },
          },
        },
      },
    },
  },

  // Seguridad global: todos los endpoints requieren Bearer salvo los que lo anulan
  security: [{ BearerAuth: [] }],

  // ── Paths ────────────────────────────────────────────────────────────────────
  paths: {

    // ══════════════════════════════════════════════════════
    // SALUD
    // ══════════════════════════════════════════════════════
    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verificación de salud del servidor',
        description: 'Endpoint público. Devuelve `ok` si el servidor está activo. No requiere autenticación.',
        security: [],
        responses: {
          200: {
            description: 'Servidor en línea',
            content: {
              'application/json': {
                example: { success: true, data: { status: 'ok' } },
              },
            },
          },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // USUARIOS
    // ══════════════════════════════════════════════════════
    '/usuarios/login': {
      post: {
        tags: ['Usuarios'],
        summary: 'Iniciar sesión',
        description: `Autentica al usuario y devuelve un token JWT junto con los datos del perfil.

**Notas:**
- No requiere autenticación previa.
- El mensaje de error es genérico para no revelar si el email existe (HU-21).
- El token devuelto debe enviarse en el header \`Authorization: Bearer <token>\` en todas las demás peticiones.`,
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email:    { type: 'string', format: 'email', example: 'admin@claudepv.com' },
                  password: { type: 'string', minLength: 6, example: 'admin123' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Autenticación exitosa',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                    usuario: {
                      id: '329d4135-13ba-4789-ab69-d3969a9e697b',
                      nombreUsuario: 'admin',
                      nombreCompleto: 'Administrador Principal',
                      rol: 'administrador',
                    },
                  },
                },
              },
            },
          },
          401: {
            description: 'Credenciales incorrectas',
            content: {
              'application/json': {
                example: { success: false, error: 'Credenciales incorrectas' },
              },
            },
          },
          400: {
            description: 'Datos de entrada inválidos',
            content: {
              'application/json': {
                example: { success: false, error: 'Datos inválidos: email: Email inválido' },
              },
            },
          },
        },
      },
    },

    '/usuarios/me': {
      get: {
        tags: ['Usuarios'],
        summary: 'Obtener perfil del usuario autenticado',
        description: 'Devuelve los datos del usuario que corresponde al token enviado. Accesible por cualquier rol.',
        responses: {
          200: {
            description: 'Perfil del usuario',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    id: '329d4135-13ba-4789-ab69-d3969a9e697b',
                    nombreUsuario: 'admin',
                    nombreCompleto: 'Administrador Principal',
                    rol: 'administrador',
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/usuarios': {
      get: {
        tags: ['Usuarios'],
        summary: 'Listar todos los usuarios',
        description: 'Devuelve todos los usuarios del sistema. **Solo administradores.**',
        responses: {
          200: {
            description: 'Lista de usuarios',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_usuario: '329d4135-...', nombre_usuario: 'admin', nombre_completo: 'Administrador Principal', rol: 'administrador', activo: true, fecha_creacion: '2026-07-01T16:56:17Z' },
                    { id_usuario: 'aabb1122-...', nombre_usuario: 'cajera1', nombre_completo: 'María López', rol: 'cajero', activo: true, fecha_creacion: '2026-07-02T08:00:00Z' },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
      post: {
        tags: ['Usuarios'],
        summary: 'Crear un nuevo usuario',
        description: `Registra un nuevo usuario en Supabase Auth y en la tabla de usuarios. **Solo administradores.**

El trigger \`handle_new_auth_user\` en la base de datos crea automáticamente la fila del perfil; este endpoint actualiza los campos definitivos a continuación.`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nombreUsuario', 'nombreCompleto', 'email', 'password', 'rol'],
                properties: {
                  nombreUsuario:  { type: 'string', minLength: 3, example: 'cajera2' },
                  nombreCompleto: { type: 'string', minLength: 3, example: 'Ana García' },
                  email:          { type: 'string', format: 'email', example: 'ana@claudepv.com' },
                  password:       { type: 'string', minLength: 6, example: 'pass123' },
                  rol:            { type: 'string', enum: ['cajero', 'administrador'], example: 'cajero' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Usuario creado exitosamente',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: { id: 'nuevo-uuid-...', nombreUsuario: 'cajera2', nombreCompleto: 'Ana García', rol: 'cajero' },
                },
              },
            },
          },
          400: {
            description: 'Datos inválidos',
            content: {
              'application/json': {
                example: { success: false, error: 'Datos inválidos: rol: El rol debe ser "cajero" o "administrador"' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          500: { $ref: '#/components/responses/InternalError' },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // PRODUCTOS
    // ══════════════════════════════════════════════════════
    '/productos': {
      get: {
        tags: ['Productos'],
        summary: 'Buscar productos activos',
        description: 'Busca productos activos por nombre o SKU (coincidencia parcial) y/o filtra por categoría exacta. Accesible por cualquier rol autenticado.',
        parameters: [
          {
            name: 'search',
            in: 'query',
            description: 'Texto a buscar en nombre o SKU (insensible a mayúsculas)',
            schema: { type: 'string', example: 'arete' },
          },
          {
            name: 'categoria',
            in: 'query',
            description: 'Categoría exacta para filtrar',
            schema: { type: 'string', example: 'collares' },
          },
        ],
        responses: {
          200: {
            description: 'Lista de productos encontrados (vacía si no hay coincidencias)',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_producto: 1, sku: 'COL-001', nombre: 'Collar Luna Plateado', categoria: 'collares', precio_venta: 85.00, stock_actual: 15, stock_minimo: 5, activo: true },
                    { id_producto: 2, sku: 'COL-002', nombre: 'Collar Corazón Dorado', categoria: 'collares', precio_venta: 95.00, stock_actual: 8, stock_minimo: 3, activo: true },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Productos'],
        summary: 'Crear un producto nuevo',
        description: `Registra un producto en el catálogo. **Solo administradores.**

**Reglas de negocio aplicadas:**
- RN-09: precio_venta debe ser mayor a \$0.
- RN-10: el SKU debe ser único en el catálogo activo.
- Las variantes (color, talla) se crean como productos independientes con SKU propio (HU-02).`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sku', 'nombre', 'precioVenta'],
                properties: {
                  sku:         { type: 'string', maxLength: 50, example: 'ARE-001' },
                  nombre:      { type: 'string', maxLength: 150, example: 'Aretes Plumas Azules' },
                  categoria:   { type: 'string', maxLength: 80, example: 'aretes' },
                  descripcion: { type: 'string', example: 'Aretes ligeros con plumas azul turquesa' },
                  precioVenta: { type: 'number', minimum: 0.01, example: 45.00 },
                  costo:       { type: 'number', minimum: 0, example: 15.00, default: 0 },
                  stockActual: { type: 'integer', minimum: 0, example: 20, default: 0 },
                  stockMinimo: { type: 'integer', minimum: 0, example: 5, default: 0 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Producto creado',
            content: {
              'application/json': {
                example: { success: true, data: { id_producto: 10, sku: 'ARE-001', nombre: 'Aretes Plumas Azules', categoria: 'aretes', precio_venta: 45.00, costo: 15.00, stock_actual: 20, stock_minimo: 5, activo: true } },
              },
            },
          },
          400: {
            description: 'Datos inválidos (ej. precio ≤ 0)',
            content: {
              'application/json': {
                example: { success: false, error: 'Datos inválidos: precioVenta: El precio de venta debe ser mayor a 0' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: {
            description: 'SKU duplicado (RN-10)',
            content: {
              'application/json': {
                example: { success: false, error: 'El SKU ya existe, ingrese uno diferente' },
              },
            },
          },
        },
      },
    },

    '/productos/categorias': {
      get: {
        tags: ['Productos'],
        summary: 'Listar categorías existentes',
        description: 'Devuelve la lista de categorías distintas presentes en el catálogo activo, sin duplicados. Accesible por cualquier rol.',
        responses: {
          200: {
            description: 'Lista de categorías',
            content: {
              'application/json': {
                example: { success: true, data: ['anillos', 'aretes', 'collares', 'pulseras'] },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/productos/{id}': {
      get: {
        tags: ['Productos'],
        summary: 'Obtener un producto por ID',
        description: 'Devuelve el detalle completo de un producto, incluyendo los campos inactivos. Accesible por cualquier rol.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } },
        ],
        responses: {
          200: {
            description: 'Producto encontrado',
            content: {
              'application/json': {
                example: { success: true, data: { id_producto: 1, sku: 'COL-001', nombre: 'Collar Luna Plateado', categoria: 'collares', precio_venta: 85.00, costo: 30.00, stock_actual: 15, stock_minimo: 5, activo: true } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Productos'],
        summary: 'Actualizar un producto',
        description: `Modifica los campos editables de un producto. **Solo administradores.**

- El SKU **no puede cambiarse** después de la creación.
- Si se cambia \`precioVenta\`, se registra un evento de auditoría (RT-06).
- \`stockActual\` no se edita aquí: para eso usar las entradas o ajustes de inventario.`,
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nombre:      { type: 'string', maxLength: 150 },
                  categoria:   { type: 'string', maxLength: 80 },
                  descripcion: { type: 'string' },
                  precioVenta: { type: 'number', minimum: 0.01 },
                  costo:       { type: 'number', minimum: 0 },
                  stockMinimo: { type: 'integer', minimum: 0 },
                },
              },
              example: { precioVenta: 90.00, stockMinimo: 8 },
            },
          },
        },
        responses: {
          200: {
            description: 'Producto actualizado',
            content: {
              'application/json': {
                example: { success: true, data: { id_producto: 1, sku: 'COL-001', precio_venta: 90.00, stock_minimo: 8 } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/productos/{id}/desactivar': {
      patch: {
        tags: ['Productos'],
        summary: 'Desactivar un producto (baja lógica)',
        description: `Marca el producto como inactivo sin borrarlo. **Solo administradores.**

- El producto deja de aparecer en búsquedas de ventas.
- El historial de ventas previas se conserva intacto (RT-05).
- No se puede desactivar un producto que ya está desactivado.`,
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } },
        ],
        responses: {
          200: {
            description: 'Producto desactivado',
            content: {
              'application/json': {
                example: { success: true, data: { id_producto: 1, activo: false } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: {
            description: 'El producto ya estaba desactivado',
            content: {
              'application/json': {
                example: { success: false, error: 'El producto ya está desactivado' },
              },
            },
          },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // VENTAS
    // ══════════════════════════════════════════════════════
    '/ventas': {
      get: {
        tags: ['Ventas'],
        summary: 'Listar ventas con filtros',
        description: 'Devuelve ventas ordenadas por fecha descendente. Admite filtros acumulables. Accesible por cualquier rol.',
        parameters: [
          { name: 'corteId', in: 'query', description: 'ID del turno de caja', schema: { type: 'integer', example: 3 } },
          { name: 'estado',  in: 'query', description: 'Estado de la venta', schema: { type: 'string', enum: ['finalizada', 'cancelada', 'devuelta', 'devuelta_parcial'] } },
          { name: 'desde',   in: 'query', description: 'Fecha/hora de inicio (ISO 8601)', schema: { type: 'string', format: 'date-time', example: '2026-07-01T00:00:00Z' } },
          { name: 'hasta',   in: 'query', description: 'Fecha/hora de fin (ISO 8601)', schema: { type: 'string', format: 'date-time', example: '2026-07-01T23:59:59Z' } },
        ],
        responses: {
          200: {
            description: 'Lista de ventas',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_venta: 5, id_corte_caja: 3, fecha_venta: '2026-07-01T14:22:00Z', total: 170.00, metodo_pago: 'efectivo', estado: 'finalizada' },
                    { id_venta: 4, id_corte_caja: 3, fecha_venta: '2026-07-01T13:10:00Z', total: 85.00, metodo_pago: 'tarjeta', estado: 'finalizada' },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Ventas'],
        summary: 'Registrar una venta',
        description: `Crea una venta completa. Accesible por cualquier rol autenticado.

**Flujo interno del endpoint:**
1. Verifica que el usuario tenga un turno de caja abierto (RN-02).
2. Valida el stock disponible de cada producto (RN-01).
3. Calcula subtotal y total con precisión decimal (RT-04).
4. Si hay descuento, verifica que \`userAuthDescuento\` sea un administrador (RN-04).
5. Verifica que el monto pagado cubra el total.
6. Persiste la venta y su detalle.
7. Descuenta el stock y registra el movimiento de inventario (HU-12).
8. Acumula los totales en el turno de caja activo.`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['items', 'metodoPago'],
                properties: {
                  items: {
                    type: 'array',
                    minItems: 1,
                    items: {
                      type: 'object',
                      required: ['idProducto', 'cantidad'],
                      properties: {
                        idProducto: { type: 'integer', example: 1 },
                        cantidad:   { type: 'integer', minimum: 1, example: 2 },
                      },
                    },
                  },
                  metodoPago:       { type: 'string', enum: ['efectivo', 'tarjeta', 'mixto'], example: 'efectivo' },
                  montoEfectivo:    { type: 'number', minimum: 0, example: 200.00, default: 0 },
                  montoTarjeta:     { type: 'number', minimum: 0, example: 0, default: 0 },
                  descuento:        { type: 'number', minimum: 0, example: 0, default: 0 },
                  userAuthDescuento:{ type: 'integer', nullable: true, example: null, description: 'ID del administrador que autoriza el descuento (obligatorio si descuento > 0)' },
                },
              },
              examples: {
                pagoEfectivo: {
                  summary: 'Pago en efectivo con cambio',
                  value: { items: [{ idProducto: 1, cantidad: 2 }], metodoPago: 'efectivo', montoEfectivo: 200, montoTarjeta: 0, descuento: 0 },
                },
                pagoMixto: {
                  summary: 'Pago mixto (efectivo + tarjeta)',
                  value: { items: [{ idProducto: 1, cantidad: 1 }, { idProducto: 3, cantidad: 2 }], metodoPago: 'mixto', montoEfectivo: 100, montoTarjeta: 85, descuento: 0 },
                },
                conDescuento: {
                  summary: 'Con descuento autorizado por administrador',
                  value: { items: [{ idProducto: 1, cantidad: 1 }], metodoPago: 'efectivo', montoEfectivo: 100, descuento: 10, userAuthDescuento: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Venta registrada exitosamente',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: { id_venta: 5, total: 170.00, cambio: 30.00, estado: 'finalizada' },
                },
              },
            },
          },
          400: {
            description: 'Error de validación o regla de negocio',
            content: {
              'application/json': {
                examples: {
                  stockInsuficiente: {
                    summary: 'Stock insuficiente (RN-01)',
                    value: { success: false, error: 'Stock insuficiente para "Collar Luna Plateado": 1 unidades disponibles' },
                  },
                  pagoInsuficiente: {
                    summary: 'Pago menor al total (HU-08)',
                    value: { success: false, error: 'El monto pagado es menor al total de la venta' },
                  },
                  descuentoSinAutorizacion: {
                    summary: 'Descuento sin autorización (RN-04)',
                    value: { success: false, error: 'Se requiere el ID del administrador que autorizó el descuento' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: {
            description: 'Producto no encontrado o inactivo',
            content: {
              'application/json': {
                example: { success: false, error: 'Producto con ID 99 no encontrado o inactivo' },
              },
            },
          },
          409: {
            description: 'Sin turno de caja abierto (RN-02)',
            content: {
              'application/json': {
                example: { success: false, error: 'No hay un turno de caja abierto. Abra un turno antes de registrar ventas' },
              },
            },
          },
        },
      },
    },

    '/ventas/{id}/ticket': {
      get: {
        tags: ['Ventas'],
        summary: 'Obtener ticket de una venta',
        description: 'Devuelve la estructura completa del ticket para impresión o visualización digital. Accesible por cualquier rol.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 5 } },
        ],
        responses: {
          200: {
            description: 'Datos del ticket',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    folio: 5,
                    fecha: '2026-07-01T14:22:00Z',
                    lineas: [{ sku: 'COL-001', nombre: 'Collar Luna Plateado', cantidad: 2, precioUnitario: 85.00, subtotal: 170.00 }],
                    subtotal: 170.00, descuento: 0, total: 170.00,
                    metodoPago: 'efectivo', montoEfectivo: 200.00, montoTarjeta: 0, cambio: 30.00,
                    estado: 'finalizada',
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/ventas/{id}/cancelar': {
      patch: {
        tags: ['Ventas'],
        summary: 'Cancelar una venta',
        description: `Cambia el estado de la venta a \`cancelada\`. **Solo administradores.**

- Solo se pueden cancelar ventas con estado \`finalizada\`.
- Se registra un evento de auditoría con el usuario y la fecha (RT-06).
- El stock **no** se revierte automáticamente al cancelar; para eso usar el endpoint de devolución.`,
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 5 } },
        ],
        responses: {
          200: {
            description: 'Venta cancelada',
            content: {
              'application/json': {
                example: { success: true, data: { id_venta: 5, estado: 'cancelada' } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: {
            description: 'La venta no puede cancelarse en su estado actual',
            content: {
              'application/json': {
                example: { success: false, error: 'Solo se pueden cancelar ventas con estado "finalizada"' },
              },
            },
          },
        },
      },
    },

    '/ventas/{id}/devolucion': {
      post: {
        tags: ['Ventas'],
        summary: 'Procesar devolución total o parcial',
        description: `Registra una devolución de una venta finalizada. **Solo administradores.**

- Crea una venta de tipo devolución vinculada a la original.
- Reintegra el stock de cada producto devuelto y registra el movimiento de inventario.
- Si se devuelven todos los ítems en sus cantidades originales, la venta original queda como \`devuelta\`; si es parcial, queda como \`devuelta_parcial\`.
- Requiere un turno de caja abierto para registrar el reembolso.`,
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'ID de la venta original a devolver', schema: { type: 'integer', example: 5 } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['items'],
                properties: {
                  items: {
                    type: 'array',
                    minItems: 1,
                    items: {
                      type: 'object',
                      required: ['idProducto', 'cantidad'],
                      properties: {
                        idProducto: { type: 'integer', example: 1 },
                        cantidad:   { type: 'integer', minimum: 1, example: 1 },
                      },
                    },
                  },
                },
              },
              examples: {
                devolucionTotal: {
                  summary: 'Devolución total (todos los ítems)',
                  value: { items: [{ idProducto: 1, cantidad: 2 }] },
                },
                devolucionParcial: {
                  summary: 'Devolución parcial (un ítem de dos)',
                  value: { items: [{ idProducto: 1, cantidad: 1 }] },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Devolución procesada',
            content: {
              'application/json': {
                example: { success: true, data: { id_venta: 6, id_venta_original: 5, total: 85.00, estado: 'devuelta' } },
              },
            },
          },
          400: {
            description: 'Producto no estaba en la venta original o cantidad supera la vendida',
            content: {
              'application/json': {
                examples: {
                  productoNoEnVenta: { value: { success: false, error: 'El producto ID 99 no estaba en la venta original' } },
                  cantidadExcedida:  { value: { success: false, error: 'La cantidad a devolver de producto ID 1 supera la vendida' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: {
            description: 'Venta no está en estado finalizada o sin turno abierto',
            content: {
              'application/json': {
                example: { success: false, error: 'Solo se pueden devolver ventas con estado "finalizada"' },
              },
            },
          },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // CORTE DE CAJA
    // ══════════════════════════════════════════════════════
    '/corte-caja': {
      get: {
        tags: ['Corte de Caja'],
        summary: 'Historial de turnos de caja',
        description: 'Lista todos los turnos, opcionalmente filtrados por rango de fechas. **Solo administradores.**',
        parameters: [
          { name: 'desde', in: 'query', description: 'Fecha de inicio (ISO 8601)', schema: { type: 'string', format: 'date-time', example: '2026-07-01T00:00:00Z' } },
          { name: 'hasta', in: 'query', description: 'Fecha de fin (ISO 8601)',    schema: { type: 'string', format: 'date-time', example: '2026-07-31T23:59:59Z' } },
        ],
        responses: {
          200: {
            description: 'Lista de turnos',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_corte: 3, estado: 'cerrado', fondo_inicial: 500.00, diferencia: 0, fecha_apertura: '2026-07-01T09:00:00Z', fecha_cierre: '2026-07-01T18:00:00Z' },
                    { id_corte: 2, estado: 'cerrado', fondo_inicial: 300.00, diferencia: -50.00, fecha_apertura: '2026-06-30T09:00:00Z', fecha_cierre: '2026-06-30T18:00:00Z' },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    '/corte-caja/abrir': {
      post: {
        tags: ['Corte de Caja'],
        summary: 'Abrir turno de caja',
        description: `Registra el inicio de un turno con el fondo inicial en efectivo. Accesible por cualquier rol autenticado.

- Un usuario solo puede tener un turno abierto a la vez.
- Todas las ventas posteriores quedarán asociadas a este turno.`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fondoInicial'],
                properties: {
                  fondoInicial: { type: 'number', minimum: 0, example: 500.00 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Turno abierto',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: { id_corte: 4, estado: 'abierto', fondo_inicial: 500.00, total_ventas_efectivo: 0, fecha_apertura: '2026-07-02T09:00:00Z' },
                },
              },
            },
          },
          400: {
            description: 'Fondo inicial inválido',
            content: {
              'application/json': {
                example: { success: false, error: 'Datos inválidos: fondoInicial: El fondo inicial no puede ser negativo' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          409: {
            description: 'Ya existe un turno abierto para este usuario',
            content: {
              'application/json': {
                example: { success: false, error: 'Ya existe un turno abierto, debe cerrarlo primero' },
              },
            },
          },
        },
      },
    },

    '/corte-caja/{id}/cerrar': {
      post: {
        tags: ['Corte de Caja'],
        summary: 'Cerrar turno con arqueo',
        description: `Cierra el turno registrando el conteo físico de efectivo. Accesible por cualquier rol autenticado.

**Lógica de arqueo:**
- Efectivo esperado = fondo_inicial + total de ventas en efectivo.
- Diferencia = contado − esperado (negativo = faltante, positivo = sobrante).
- Si hay **faltante**, \`comentarioDiferencia\` es obligatorio (RN-06).
- Si hay **sobrante**, el cierre procede sin bloqueo.`,
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'ID del turno a cerrar', schema: { type: 'integer', example: 4 } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['totalEfectivoContado'],
                properties: {
                  totalEfectivoContado:  { type: 'number', minimum: 0, example: 1700.00 },
                  comentarioDiferencia:  { type: 'string', example: '', description: 'Obligatorio si hay faltante' },
                },
              },
              examples: {
                sinDiferencia: {
                  summary: 'Sin diferencia ($1700 esperado, $1700 contado)',
                  value: { totalEfectivoContado: 1700.00 },
                },
                conFaltante: {
                  summary: 'Faltante de $50 con comentario obligatorio',
                  value: { totalEfectivoContado: 1650.00, comentarioDiferencia: 'Error al dar cambio en la venta #3' },
                },
                conSobrante: {
                  summary: 'Sobrante de $30 (no requiere comentario)',
                  value: { totalEfectivoContado: 1730.00 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Turno cerrado exitosamente',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: { id_corte: 4, estado: 'cerrado', total_efectivo_esperado: 1700.00, total_efectivo_contado: 1700.00, diferencia: 0.00, fecha_cierre: '2026-07-02T18:00:00Z' },
                },
              },
            },
          },
          400: {
            description: 'Faltante sin comentario o datos inválidos',
            content: {
              'application/json': {
                example: { success: false, error: 'Se detectó un faltante. Debe ingresar un comentario explicando la diferencia' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          409: {
            description: 'El turno ya fue cerrado previamente',
            content: {
              'application/json': {
                example: { success: false, error: 'El turno ya fue cerrado' },
              },
            },
          },
        },
      },
    },

    '/corte-caja/{id}/reporte': {
      get: {
        tags: ['Corte de Caja'],
        summary: 'Reporte detallado de un turno',
        description: 'Devuelve el reporte completo de un turno con desglose por método de pago. **Solo administradores.** Funciona tanto para turnos cerrados como para el turno actualmente abierto.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 3 } },
        ],
        responses: {
          200: {
            description: 'Reporte del turno',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    idCorte: 3,
                    estado: 'cerrado',
                    fechaApertura: '2026-07-01T09:00:00Z',
                    fechaCierre: '2026-07-01T18:00:00Z',
                    fondoInicial: 500.00,
                    desglosePorMetodoPago: { efectivo: 1200.00, tarjeta: 300.00, mixto: 0 },
                    totalEfectivoEsperado: 1700.00,
                    totalEfectivoContado: 1700.00,
                    diferencia: 0,
                    comentarioDiferencia: null,
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // INVENTARIO
    // ══════════════════════════════════════════════════════
    '/inventario/entradas': {
      post: {
        tags: ['Inventario'],
        summary: 'Registrar entrada de mercancía',
        description: `Incrementa el stock de un producto y registra el movimiento en la bitácora de inventario. **Solo administradores.**

El movimiento se registra con tipo \`entrada_compra\` e incluye proveedor y costo unitario para trazabilidad.`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idProducto', 'cantidad', 'proveedor', 'costoUnitario'],
                properties: {
                  idProducto:   { type: 'integer', example: 1 },
                  cantidad:     { type: 'integer', minimum: 1, example: 50 },
                  proveedor:    { type: 'string', maxLength: 150, example: 'Bisutería Mayorista S.A.' },
                  costoUnitario:{ type: 'number', minimum: 0, example: 28.00 },
                  comentario:   { type: 'string', example: 'Pedido de temporada alta' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Entrada registrada',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: { id_movimiento: 42, tipo_movimiento: 'entrada_compra', cantidad: 50, stock_resultante: 65, proveedor: 'Bisutería Mayorista S.A.', costo_unitario: 28.00 },
                },
              },
            },
          },
          400: { description: 'Datos inválidos', content: { 'application/json': { example: { success: false, error: 'Datos inválidos: cantidad: La cantidad debe ser un entero positivo' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { description: 'Producto no encontrado o inactivo', content: { 'application/json': { example: { success: false, error: 'Producto no encontrado o inactivo' } } } },
        },
      },
    },

    '/inventario/ajustes': {
      post: {
        tags: ['Inventario'],
        summary: 'Registrar ajuste manual de inventario',
        description: `Modifica el stock de un producto con un motivo documentado. **Solo administradores.**

**Reglas:**
- RN-03: el stock nunca puede quedar negativo.
- RN-05: el motivo es siempre obligatorio.
- Motivos predefinidos: \`merma\`, \`robo\`, \`error_conteo\`, \`otro\`.
- La cantidad puede ser negativa (merma/robo) o positiva (corrección de conteo).
- El movimiento queda en la bitácora inmutable (RT-05).`,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idProducto', 'cantidad', 'motivo'],
                properties: {
                  idProducto: { type: 'integer', example: 1 },
                  cantidad:   { type: 'integer', example: -2, description: 'Negativo = salida (merma/robo), positivo = entrada (corrección)' },
                  motivo:     { type: 'string', example: 'merma', description: 'merma | robo | error_conteo | otro | texto libre' },
                  comentario: { type: 'string', example: 'Collar dañado al caer del exhibidor' },
                },
              },
              examples: {
                merma:        { summary: 'Merma por daño',       value: { idProducto: 1, cantidad: -2, motivo: 'merma', comentario: 'Collares dañados al caer' } },
                robo:         { summary: 'Pérdida por robo',     value: { idProducto: 3, cantidad: -1, motivo: 'robo' } },
                errorConteo:  { summary: 'Corrección de conteo', value: { idProducto: 2, cantidad: 5, motivo: 'error_conteo', comentario: 'Conteo inicial incorrecto en la carga' } },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Ajuste registrado',
            content: {
              'application/json': {
                example: { success: true, data: { id_movimiento: 43, tipo_movimiento: 'ajuste_manual', cantidad: -2, stock_resultante: 13, motivo: 'merma' } },
              },
            },
          },
          400: {
            description: 'Datos inválidos o stock quedaría negativo (RN-03)',
            content: {
              'application/json': {
                examples: {
                  stockNegativo: { value: { success: false, error: 'El ajuste dejaría el stock en -2. El stock no puede ser negativo' } },
                  sinMotivo:     { value: { success: false, error: 'Datos inválidos: motivo: El motivo del ajuste es obligatorio' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    '/inventario/alertas': {
      get: {
        tags: ['Inventario'],
        summary: 'Productos con stock bajo el mínimo',
        description: 'Devuelve los productos activos cuyo `stock_actual ≤ stock_minimo`. **Solo administradores.**',
        responses: {
          200: {
            description: 'Lista de productos con stock bajo',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_producto: 3, sku: 'PUL-001', nombre: 'Pulsera Coral', categoria: 'pulseras', stock_actual: 2, stock_minimo: 5 },
                    { id_producto: 7, sku: 'ANI-003', nombre: 'Anillo Plata Talla 7', categoria: 'anillos', stock_actual: 0, stock_minimo: 3 },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    '/inventario/productos/{id}/movimientos': {
      get: {
        tags: ['Inventario'],
        summary: 'Historial de movimientos de un producto',
        description: 'Devuelve todos los movimientos de inventario de un producto, ordenados de más reciente a más antiguo. **Solo administradores.**',
        parameters: [
          { name: 'id', in: 'path', required: true, description: 'ID del producto', schema: { type: 'integer', example: 1 } },
        ],
        responses: {
          200: {
            description: 'Historial de movimientos',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    { id_movimiento: 42, tipo_movimiento: 'salida_venta', cantidad: -2, stock_resultante: 13, fecha_movimiento: '2026-07-01T14:22:00Z', usuarios: { nombre_usuario: 'cajera1' } },
                    { id_movimiento: 10, tipo_movimiento: 'entrada_compra', cantidad: 50, stock_resultante: 65, proveedor: 'Bisutería Mayorista S.A.', costo_unitario: 28.00, fecha_movimiento: '2026-06-28T10:00:00Z', usuarios: { nombre_usuario: 'admin' } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ══════════════════════════════════════════════════════
    // REPORTES
    // ══════════════════════════════════════════════════════
    '/reportes/ventas': {
      get: {
        tags: ['Reportes'],
        summary: 'Reporte de ventas por periodo',
        description: 'Calcula métricas de ventas para el rango de fechas indicado. **Solo administradores.** Sin filtros devuelve el histórico completo.',
        parameters: [
          { name: 'desde', in: 'query', schema: { type: 'string', format: 'date-time', example: '2026-07-01T00:00:00Z' } },
          { name: 'hasta', in: 'query', schema: { type: 'string', format: 'date-time', example: '2026-07-31T23:59:59Z' } },
        ],
        responses: {
          200: {
            description: 'Reporte de ventas',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    totalVentas: 12450.00,
                    numeroTickets: 87,
                    ticketPromedio: 143.10,
                    productoMasVendido: { idProducto: 1, nombre: 'Collar Luna Plateado', sku: 'COL-001', cantidadTotal: 34 },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    '/reportes/inventario': {
      get: {
        tags: ['Reportes'],
        summary: 'Reporte de inventario actual',
        description: 'Devuelve el estado actual del inventario: stock por producto, valor total a costo y a precio de venta, y lista de productos bajo el mínimo. **Solo administradores.**',
        responses: {
          200: {
            description: 'Reporte de inventario',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: {
                    productos: [
                      { id_producto: 1, sku: 'COL-001', nombre: 'Collar Luna Plateado', categoria: 'collares', stock_actual: 13, stock_minimo: 5, costo: 30.00, precio_venta: 85.00 },
                    ],
                    productosStockBajo: [
                      { id_producto: 3, sku: 'PUL-001', nombre: 'Pulsera Coral', stock_actual: 2, stock_minimo: 5 },
                    ],
                    valorInventario: { totalCosto: 3850.00, totalVenta: 10625.00 },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },

  // Agrupación de endpoints en la UI
  tags: [
    { name: 'Sistema',        description: 'Endpoints de infraestructura y salud' },
    { name: 'Usuarios',       description: 'Autenticación y gestión de cuentas (HU-21, HU-22)' },
    { name: 'Productos',      description: 'Catálogo de bisutería (HU-01 a HU-05)' },
    { name: 'Ventas',         description: 'Registro de ventas, tickets y devoluciones (HU-06 a HU-11)' },
    { name: 'Corte de Caja',  description: 'Turnos de caja, apertura, arqueo y cierre (HU-17 a HU-20)' },
    { name: 'Inventario',     description: 'Entradas, ajustes y alertas de stock (HU-12 a HU-16)' },
    { name: 'Reportes',       description: 'Métricas de ventas e inventario (Spec §7)' },
  ],
};

module.exports = swaggerDefinition;
