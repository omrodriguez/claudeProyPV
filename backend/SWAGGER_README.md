# Documentación Swagger — POS ITH

## Archivos incluidos en este zip

| Archivo | Destino en el proyecto | Descripción |
|---|---|---|
| `src/docs/swagger.js` | `backend/src/docs/swagger.js` | Especificación OpenAPI 3.0 completa |
| `src/docs/swagger-setup.js` | `backend/src/docs/swagger-setup.js` | Integración con `swagger-ui-express` |
| `src/app.js` | `backend/src/app.js` | `app.js` actualizado con Swagger montado |
| `package.json` | `backend/package.json` | Añade `swagger-ui-express` como dependencia |

---

## Instalación

```bash
# Desde la raíz de backend/
npm install
```

Esto instala `swagger-ui-express` (y todas las dependencias existentes).

---

## Uso

```bash
npm run dev
```

Abrir en el navegador:

| URL | Descripción |
|---|---|
| `http://localhost:4000/api-docs` | Interfaz interactiva Swagger UI |
| `http://localhost:4000/api-docs.json` | JSON de la especificación (para Postman / Insomnia) |

---

## Cómo probar un endpoint desde la UI

1. Abre `http://localhost:4000/api-docs`.
2. Expande **Usuarios → POST /usuarios/login**.
3. Presiona **Try it out → Execute** con las credenciales de tu usuario.
4. Copia el token del campo `data.token` en la respuesta.
5. Presiona el botón **Authorize 🔒** (esquina superior derecha).
6. Ingresa `Bearer <token>` en el campo y confirma.
7. Todos los endpoints autenticados ahora enviarán tu token automáticamente.

---

## Estructura de la especificación

```
swagger.js
├── info          — Título, versión, descripción general, tabla de roles
├── servers       — URLs de desarrollo y producción
├── components
│   ├── securitySchemes — BearerAuth (JWT)
│   ├── schemas         — Entidades: Usuario, Producto, Venta, Ticket, CorteCaja...
│   └── responses       — Respuestas de error reutilizables (401, 403, 404, 500)
├── security      — BearerAuth aplicado globalmente
├── paths         — 21 endpoints documentados con ejemplos de request y response
└── tags          — Agrupación: Sistema, Usuarios, Productos, Ventas, Corte de Caja, Inventario, Reportes
```

---

## Endpoints documentados

### Sistema (1)
- `GET /health`

### Usuarios (4)
- `POST /usuarios/login` — sin autenticación
- `GET /usuarios/me`
- `GET /usuarios` — solo administrador
- `POST /usuarios` — solo administrador

### Productos (6)
- `GET /productos`
- `GET /productos/categorias`
- `GET /productos/{id}`
- `POST /productos` — solo administrador
- `PUT /productos/{id}` — solo administrador
- `PATCH /productos/{id}/desactivar` — solo administrador

### Ventas (5)
- `GET /ventas`
- `GET /ventas/{id}/ticket`
- `POST /ventas`
- `PATCH /ventas/{id}/cancelar` — solo administrador
- `POST /ventas/{id}/devolucion` — solo administrador

### Corte de Caja (4)
- `GET /corte-caja` — solo administrador
- `POST /corte-caja/abrir`
- `POST /corte-caja/{id}/cerrar`
- `GET /corte-caja/{id}/reporte` — solo administrador

### Inventario (4)
- `POST /inventario/entradas` — solo administrador
- `POST /inventario/ajustes` — solo administrador
- `GET /inventario/alertas` — solo administrador
- `GET /inventario/productos/{id}/movimientos` — solo administrador

### Reportes (2)
- `GET /reportes/ventas` — solo administrador
- `GET /reportes/inventario` — solo administrador
