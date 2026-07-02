# POS ITH — Backend

Sistema de Punto de Venta para Bisutería · **ITH Sistema y Computación**
Stack: Node.js · Express · Supabase (PostgreSQL)

---

## Instalación rápida

```bash
cp .env.example .env      # Completar las variables de entorno
npm install
npm run dev               # Modo desarrollo con nodemon
```

Verificar que el servidor responde:
```bash
curl http://localhost:3000/api/health
# { "success": true, "data": { "status": "ok" } }
```

---

## Variables de entorno requeridas

| Variable | Descripción |
|---|---|
| `SUPABASE_URL` | URL del proyecto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Llave de servicio (nunca exponer al cliente) |
| `PORT` | Puerto del servidor (default: 3000) |
| `NODE_ENV` | `development` o `production` |

---

## Autenticación

Todos los endpoints (excepto `/api/health` y `/api/usuarios/login`) requieren un header:

```
Authorization: Bearer <token>
```

El token se obtiene al hacer login. Los roles son `cajero` y `administrador`.

---

## Endpoints

### Salud
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/health` | — | Verificación de que el servidor está activo |

### Usuarios
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/usuarios/login` | — | Autenticarse y obtener token |
| GET | `/api/usuarios/me` | Cualquiera | Datos del usuario autenticado |
| GET | `/api/usuarios` | Admin | Listar todos los usuarios |
| POST | `/api/usuarios` | Admin | Crear un nuevo usuario |

**Payload login:**
```json
{ "email": "cajero@ith.com", "password": "123456" }
```

### Productos
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/productos?search=&categoria=` | Cualquiera | Buscar productos activos |
| GET | `/api/productos/categorias` | Cualquiera | Listar categorías existentes |
| GET | `/api/productos/:id` | Cualquiera | Detalle de un producto |
| POST | `/api/productos` | Admin | Crear producto |
| PUT | `/api/productos/:id` | Admin | Editar producto |
| PATCH | `/api/productos/:id/desactivar` | Admin | Dar de baja un producto |

**Payload crear producto:**
```json
{
  "sku": "COL-001",
  "nombre": "Collar Luna Plateado",
  "categoria": "collares",
  "precioVenta": 85.00,
  "costo": 30.00,
  "stockActual": 20,
  "stockMinimo": 5
}
```

### Corte de Caja
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/corte-caja/abrir` | Cualquiera | Abrir turno con fondo inicial |
| POST | `/api/corte-caja/:id/cerrar` | Cualquiera | Cerrar turno con arqueo |
| GET | `/api/corte-caja/:id/reporte` | Admin | Reporte detallado de un turno |
| GET | `/api/corte-caja?desde=&hasta=` | Admin | Historial de turnos |

**Payload abrir turno:**
```json
{ "fondoInicial": 500 }
```

**Payload cerrar turno:**
```json
{ "totalEfectivoContado": 1700, "comentarioDiferencia": "" }
```

### Ventas
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/ventas?corteId=&estado=&desde=&hasta=` | Cualquiera | Listar ventas con filtros |
| GET | `/api/ventas/:id/ticket` | Cualquiera | Datos del ticket de una venta |
| POST | `/api/ventas` | Cualquiera | Registrar venta |
| PATCH | `/api/ventas/:id/cancelar` | Admin | Cancelar venta |
| POST | `/api/ventas/:id/devolucion` | Admin | Procesar devolución |

**Payload registrar venta:**
```json
{
  "items": [
    { "idProducto": 1, "cantidad": 2 },
    { "idProducto": 3, "cantidad": 1 }
  ],
  "metodoPago": "efectivo",
  "montoEfectivo": 300,
  "montoTarjeta": 0,
  "descuento": 0
}
```

**Payload devolución parcial:**
```json
{
  "items": [{ "idProducto": 1, "cantidad": 1 }]
}
```

### Inventario
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/inventario/entradas` | Admin | Registrar entrada de mercancía |
| POST | `/api/inventario/ajustes` | Admin | Ajuste manual de stock |
| GET | `/api/inventario/alertas` | Admin | Productos con stock bajo el mínimo |
| GET | `/api/inventario/productos/:id/movimientos` | Admin | Historial de movimientos |

**Payload entrada de mercancía:**
```json
{
  "idProducto": 1,
  "cantidad": 50,
  "proveedor": "Bisutería Mayorista S.A.",
  "costoUnitario": 28.00,
  "comentario": "Pedido de temporada"
}
```

**Payload ajuste manual:**
```json
{
  "idProducto": 1,
  "cantidad": -2,
  "motivo": "merma",
  "comentario": "Producto dañado al caer"
}
```

### Reportes
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/reportes/ventas?desde=&hasta=` | Admin | Resumen de ventas por periodo |
| GET | `/api/reportes/inventario` | Admin | Valor y estado del inventario |

---

## Estructura de carpetas

```
src/
├── config/           # Supabase client, validación de env
├── controllers/      # Lógica de negocio por módulo
├── middleware/        # auth, role, validate
├── models/           # Consultas a Supabase
├── routes/           # Definición de endpoints
├── utils/            # currency, audit-log
├── app.js            # Express + rutas registradas
└── server.js         # Punto de entrada HTTP
```

---

## Respaldo de base de datos (RT-07)

Supabase incluye backups automáticos diarios en planes Pro y superiores.
Para verificar o restaurar: **Supabase Dashboard → Project Settings → Backups**.
En plan gratuito se recomienda configurar un export periódico desde la sección **SQL Editor**.

---

## Convenciones de código

- Variables y funciones: `camelCase` en inglés
- Comentarios: en español
- Archivos: `kebab-case` en inglés
- Rutas HTTP: `kebab-case` en español
- Respuestas: `{ success: true/false, data/error: ... }`
