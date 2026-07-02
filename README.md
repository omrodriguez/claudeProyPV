# Sistema de Punto de Venta — Bisutería
### ITH Sistema y Computación

Sistema completo de punto de venta para negocios de bisutería y accesorios. Cubre el ciclo completo de operación: autenticación de usuarios por rol, catálogo de productos, registro de ventas con cálculo de cambio, control de inventario, corte de caja con arqueo y reportes de gestión.

---

## Índice

1. [Descripción general](#1-descripción-general)
2. [Tecnologías](#2-tecnologías)
3. [Prerequisitos](#3-prerequisitos)
4. [Estructura del repositorio](#4-estructura-del-repositorio)
5. [Instalación](#5-instalación)
6. [Variables de entorno](#6-variables-de-entorno)
7. [Base de datos](#7-base-de-datos)
8. [Correr en desarrollo](#8-correr-en-desarrollo)
9. [Correr las pruebas](#9-correr-las-pruebas)
10. [Documentación de la API](#10-documentación-de-la-api)
11. [Roles y permisos](#11-roles-y-permisos)
12. [Módulos del sistema](#12-módulos-del-sistema)

---

## 1. Descripción general

El sistema está dividido en tres proyectos independientes que trabajan en conjunto:

| Proyecto | Carpeta | Descripción |
|---|---|---|
| **Backend** | `backend/` | API REST en Node.js + Express. Contiene la lógica de negocio, validaciones y acceso a la base de datos vía Supabase. |
| **Frontend** | `frontend/` | SPA en React + Vite. Interfaz de usuario adaptada para pantallas táctiles, con acceso condicional por rol. |
| **Base de datos** | Supabase (PostgreSQL) | Esquema con 7 tablas, restricciones de integridad, trigger de sincronización de usuarios y bitácora de auditoría. |

### Flujo general de una venta

```
Cajero inicia sesión
    → Abre turno de caja (fondo inicial)
        → Busca productos (por nombre, SKU o lector de barras)
        → Arma el carrito y aplica descuento (si aplica, requiere autorización)
        → Registra el pago (efectivo / tarjeta / mixto)
        → El sistema descuenta el stock y emite el ticket
    → Al final del turno, realiza el arqueo y cierra la caja
        → El administrador revisa el reporte de corte
```

---

## 2. Tecnologías

### Backend

| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | ≥ 18 | Entorno de ejecución |
| Express | 4.19 | Framework HTTP y enrutamiento |
| Supabase JS | 2.45 | Cliente de base de datos y autenticación |
| Zod | 3.23 | Validación de esquemas de entrada |
| dotenv | 16.4 | Carga de variables de entorno |
| cors | 2.8 | Cabeceras CORS para el frontend |
| swagger-ui-express | 5.0 | Documentación interactiva de la API |
| Jest | 29.7 | Framework de pruebas unitarias |
| Babel | 7.24 | Transpilación para compatibilidad con Jest |
| nodemon | 3.1 | Recarga automática en desarrollo |

### Frontend

| Tecnología | Versión | Uso |
|---|---|---|
| React | 18.3 | Biblioteca de interfaz de usuario |
| Vite | 5.3 | Bundler y servidor de desarrollo |
| React Router DOM | 6.24 | Enrutamiento del lado del cliente |
| Axios | 1.7 | Cliente HTTP con interceptores |
| Tailwind CSS | 3.4 | Estilos utilitarios y diseño responsivo |

### Infraestructura

| Tecnología | Uso |
|---|---|
| Supabase | Base de datos PostgreSQL administrada, autenticación y almacenamiento |
| PostgreSQL 15 | Motor de base de datos subyacente |

---

## 3. Prerequisitos

Antes de instalar, asegúrate de tener:

- **Node.js ≥ 18** — [descargar](https://nodejs.org)
- **npm ≥ 9** (incluido con Node.js)
- **Cuenta en Supabase** — [supabase.com](https://supabase.com) (plan gratuito es suficiente para desarrollo)
- **Git** — para clonar el repositorio

Verificar versiones instaladas:

```bash
node --version    # debe mostrar v18.x.x o superior
npm --version     # debe mostrar 9.x.x o superior
```

---

## 4. Estructura del repositorio

```
pos-bisuteria/
│
├── backend/                        # API REST — Node.js + Express
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js              # Carga y validación de variables de entorno
│   │   │   └── supabase-client.js  # Instancia única del cliente de Supabase
│   │   │
│   │   ├── controllers/            # Lógica de negocio por módulo
│   │   │   ├── user-controller.js
│   │   │   ├── product-controller.js
│   │   │   ├── sale-controller.js
│   │   │   ├── cash-register-controller.js
│   │   │   ├── inventory-controller.js
│   │   │   └── report-controller.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.js             # Valida JWT y adjunta req.user
│   │   │   ├── role.js             # Restringe acceso por rol (cajero / administrador)
│   │   │   └── validate.js         # Aplica esquemas Zod al request body
│   │   │
│   │   ├── models/                 # Consultas a Supabase
│   │   │   ├── user-model.js
│   │   │   ├── product-model.js
│   │   │   ├── sale-model.js
│   │   │   ├── cash-register-model.js
│   │   │   └── inventory-model.js
│   │   │
│   │   ├── routes/                 # Definición de endpoints Express
│   │   │   ├── user-routes.js
│   │   │   ├── product-routes.js
│   │   │   ├── sale-routes.js
│   │   │   ├── cash-register-routes.js
│   │   │   ├── inventory-routes.js
│   │   │   └── report-routes.js
│   │   │
│   │   ├── docs/
│   │   │   ├── swagger.js          # Especificación OpenAPI 3.0 (21 endpoints)
│   │   │   └── swagger-setup.js    # Montaje de swagger-ui-express en Express
│   │   │
│   │   ├── utils/
│   │   │   ├── currency.js         # roundMoney / sumMoney (precisión decimal RT-04)
│   │   │   └── audit-log.js        # Registro de operaciones sensibles (RT-06)
│   │   │
│   │   ├── app.js                  # Express: middlewares globales y registro de rutas
│   │   └── server.js               # Punto de entrada: levanta el servidor HTTP
│   │
│   ├── __tests__/                  # Pruebas Jest
│   │   ├── currency.test.js        # Pruebas de utilidades monetarias
│   │   ├── sale-controller.test.js # Pruebas de ventas (stock, totales, descuentos)
│   │   └── cash-register-controller.test.js  # Pruebas de corte de caja
│   │
│   ├── babel.config.js             # Configuración de Babel para Jest
│   ├── jest.config.js              # Configuración de Jest
│   ├── .env.example                # Plantilla de variables de entorno
│   └── package.json
│
├── frontend/                       # SPA — React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/             # Componentes reutilizables
│   │   │   │   ├── Button/         # Botón con variantes y estado de carga
│   │   │   │   ├── Modal/          # Modal accesible con cierre por Escape
│   │   │   │   ├── Toast/          # Notificaciones temporales de éxito/error
│   │   │   │   ├── Table/          # Tabla genérica con columnas configurables
│   │   │   │   └── MainLayout/     # Layout con barra lateral adaptada al rol
│   │   │   │
│   │   │   ├── productos/
│   │   │   │   ├── ProductoSearchBar.jsx   # Buscador con debounce + lector de barras
│   │   │   │   ├── ProductoList.jsx        # Tabla con filtros y acciones por rol
│   │   │   │   └── ProductoForm.jsx        # Formulario crear / editar producto
│   │   │   │
│   │   │   ├── ventas/
│   │   │   │   ├── CarritoVenta.jsx        # Carrito con controles de cantidad táctiles
│   │   │   │   ├── PagoForm.jsx            # Cobro con cálculo de cambio en tiempo real
│   │   │   │   ├── TicketVenta.jsx         # Ticket imprimible (CSS @media print)
│   │   │   │   └── DevolucionForm.jsx      # Devolución total o parcial por folio
│   │   │   │
│   │   │   ├── inventario/
│   │   │   │   ├── AlertaStockBajo.jsx     # Banner colapsable de alertas
│   │   │   │   ├── EntradaInventarioForm.jsx  # Entrada de mercancía con stock resultante
│   │   │   │   ├── AjusteInventarioForm.jsx   # Ajuste manual con bloqueo si queda negativo
│   │   │   │   └── HistorialMovimientos.jsx   # Bitácora de movimientos en modal
│   │   │   │
│   │   │   └── corte-caja/
│   │   │       ├── AperturaCajaForm.jsx    # Registro del fondo inicial
│   │   │       ├── CierreCajaForm.jsx      # Arqueo con diferencia en tiempo real
│   │   │       └── ReporteCorte.jsx        # Desglose por método de pago
│   │   │
│   │   ├── pages/
│   │   │   ├── Login/              # Pantalla de inicio de sesión
│   │   │   ├── Dashboard/          # Panel con accesos directos por rol
│   │   │   ├── Ventas/             # Punto de venta (buscador + carrito + cobro)
│   │   │   ├── Productos/          # Catálogo (solo administrador)
│   │   │   ├── Inventario/         # Control de stock (solo administrador)
│   │   │   ├── CorteCaja/          # Turno de caja y historial
│   │   │   └── Reportes/           # Ventas e inventario por periodo (solo administrador)
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Sesión, token y rol del usuario activo
│   │   │   └── CajaContext.jsx     # Turno de caja activo del usuario
│   │   │
│   │   ├── hooks/
│   │   │   ├── useVentas.js        # Estado del carrito con cálculo reactivo de totales
│   │   │   ├── useProductos.js     # CRUD de productos con actualización optimista
│   │   │   └── useCorteCaja.js     # Historial y reportes de turnos
│   │   │
│   │   ├── routes/
│   │   │   ├── AppRoutes.jsx       # Definición central de rutas
│   │   │   └── ProtectedRoute.jsx  # Guarda de autenticación y autorización por rol
│   │   │
│   │   ├── services/               # Funciones de llamada a la API
│   │   │   ├── apiClient.js        # Axios con interceptores de JWT y 401
│   │   │   ├── usuarios.api.js
│   │   │   ├── productos.api.js
│   │   │   ├── ventas.api.js
│   │   │   ├── corteCaja.api.js
│   │   │   ├── inventario.api.js
│   │   │   └── reportes.api.js
│   │   │
│   │   ├── utils/
│   │   │   ├── formatCurrency.js   # Intl.NumberFormat para moneda MXN
│   │   │   └── formatDate.js       # Intl.DateTimeFormat en español
│   │   │
│   │   ├── App.jsx                 # Raíz: BrowserRouter + proveedores de contexto
│   │   └── main.jsx                # Punto de entrada de React
│   │
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── README.md                       # Este archivo
```

---

## 5. Instalación

### 5.1 Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/pos-bisuteria.git
cd pos-bisuteria
```

### 5.2 Instalar dependencias del backend

```bash
cd backend
npm install
```

### 5.3 Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

---

## 6. Variables de entorno

### Backend — `backend/.env`

Copia la plantilla y completa los valores:

```bash
cp backend/.env.example backend/.env
```

| Variable | Obligatoria | Descripción | Ejemplo |
|---|---|---|---|
| `SUPABASE_URL` | ✅ | URL del proyecto en Supabase | `https://abcxyz.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Llave de servicio con acceso total. **Nunca exponer al cliente.** | `eyJhbGci...` |
| `PORT` | ✅ | Puerto en que escucha Express | `4000` |
| `NODE_ENV` | — | Entorno de ejecución | `development` |

Dónde encontrar los valores de Supabase:
> **Supabase Dashboard → Project Settings → API**
> Usar la llave etiquetada **`service_role` `secret`** (no la `anon public`).

Archivo `.env` resultante:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
PORT=4000
NODE_ENV=development
```

> ⚠️ El archivo `.env` está en `.gitignore`. Nunca lo commits al repositorio.

### Frontend — `frontend/.env`

```bash
cp frontend/.env.example frontend/.env
```

| Variable | Obligatoria | Descripción | Ejemplo |
|---|---|---|---|
| `VITE_API_URL` | ✅ | URL base del backend Express (sin slash al final) | `http://localhost:4000/api` |

Archivo `.env` resultante:

```env
VITE_API_URL=http://localhost:4000/api
```

> Las variables del frontend deben llevar el prefijo `VITE_` para que Vite las exponga al navegador.

---

## 7. Base de datos

### 7.1 Ejecutar la migración inicial

El sistema incluye el script SQL completo. Ejecútalo **una sola vez** desde el editor SQL de Supabase:

1. Abre **Supabase Dashboard → SQL Editor → New query**.
2. Copia y pega el contenido de `backend/schema_pos_bisuteria.sql`.
3. Presiona **Run**.
4. Verifica que se hayan creado las 7 tablas:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

Resultado esperado:

```
auditoria
corte_caja
detalle_venta
movimientos_inventario
productos
usuarios
ventas
```

### 7.2 Tablas del esquema

| Tabla | Descripción |
|---|---|
| `usuarios` | Perfiles vinculados a Supabase Auth (UUID compartido). Sin `password_hash`. |
| `productos` | Catálogo de bisutería con SKU único, precios y stock. |
| `ventas` | Encabezado de cada venta: totales, método de pago, estado. |
| `detalle_venta` | Líneas de producto por venta. |
| `corte_caja` | Turnos de caja: apertura, arqueo y cierre. |
| `movimientos_inventario` | Bitácora inmutable de cambios de stock. |
| `auditoria` | Registro de operaciones sensibles (cambios de precio, cancelaciones, ajustes). |

### 7.3 Crear el primer usuario administrador

El trigger `handle_new_auth_user` crea automáticamente el perfil en `usuarios` cuando se registra alguien en Supabase Auth. Para el primer administrador:

1. Ve a **Supabase Dashboard → Authentication → Users → Add user**.
2. Ingresa email y contraseña.
3. Ejecuta en SQL Editor para asignar el rol de administrador:

```sql
UPDATE usuarios
SET rol = 'administrador',
    nombre_completo = 'Administrador Principal',
    nombre_usuario = 'admin'
WHERE id_usuario = (
    SELECT id FROM auth.users WHERE email = 'tu-email@ejemplo.com'
);
```

### 7.4 Row Level Security

El sistema usa la `SERVICE_ROLE_KEY` en el backend, que bypasea RLS automáticamente. Por esa razón **RLS está deshabilitado** en todas las tablas — la seguridad se gestiona enteramente en los middlewares de Express (`auth.js` y `role.js`). Nunca exponer la `SERVICE_ROLE_KEY` al frontend.

---

## 8. Correr en desarrollo

### 8.1 Iniciar el backend

```bash
cd backend
npm run dev
```

Salida esperada:

```
[server] POS ITH Sistema y Computación
[server] Entorno : development
[server] Puerto  : 4000
[server] Health  : http://localhost:4000/api/health
[swagger] Documentación disponible en http://localhost:4000/api-docs
```

Verificar que responde:

```bash
curl http://localhost:4000/api/health
# { "success": true, "data": { "status": "ok" } }
```

### 8.2 Iniciar el frontend

En otra terminal:

```bash
cd frontend
npm run dev
```

Salida esperada:

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

Abrir **`http://localhost:5173`** en el navegador e iniciar sesión con las credenciales del administrador creado en el paso 7.3.

### 8.3 Scripts disponibles

#### Backend

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática (nodemon) |
| `npm start` | Servidor de producción (sin nodemon) |
| `npm test` | Ejecutar todas las pruebas Jest |

#### Frontend

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR en `localhost:5173` |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Vista previa del build de producción |

---

## 9. Correr las pruebas

Las pruebas están en `backend/__tests__/` y cubren los escenarios críticos del sistema.

```bash
cd backend

# Ejecutar todas las pruebas
npm test

# Con reporte de cobertura
npx jest --coverage

# Solo un módulo específico
npx jest __tests__/currency.test.js
npx jest __tests__/sale-controller.test.js
npx jest __tests__/cash-register-controller.test.js

# Modo watch (re-ejecuta al guardar)
npx jest --watch
```

### Cobertura de pruebas

| Archivo de prueba | Módulo probado | Escenarios cubiertos |
|---|---|---|
| `currency.test.js` | `utils/currency.js` | Precisión decimal, errores de punto flotante (RT-04) |
| `sale-controller.test.js` | `controllers/sale-controller.js` | Stock insuficiente, cálculo de totales, cambio, descuentos, autorización, devoluciones |
| `cash-register-controller.test.js` | `controllers/cash-register-controller.js` | Apertura de turno, arqueo sin diferencia, faltante con comentario, sobrante, reporte desglosado |

Resultado esperado:

```
PASS __tests__/currency.test.js
PASS __tests__/sale-controller.test.js
PASS __tests__/cash-register-controller.test.js

Test Suites: 3 passed, 3 total
Tests:       28 passed, 28 total
```

> Las pruebas mockean todos los modelos con `jest.mock()` y no requieren conexión a Supabase.

---

## 10. Documentación de la API

Con el backend corriendo, la documentación interactiva está disponible en:

| URL | Descripción |
|---|---|
| `http://localhost:4000/api-docs` | Swagger UI interactivo |
| `http://localhost:4000/api-docs.json` | Especificación JSON (para importar en Postman o Insomnia) |

### Cómo autenticarse en Swagger UI

1. Expande **Usuarios → POST /usuarios/login** y presiona **Try it out**.
2. Ingresa tu email y contraseña, presiona **Execute**.
3. Copia el valor de `data.token` de la respuesta.
4. Presiona el botón **Authorize 🔒** (esquina superior derecha de la UI).
5. Escribe `Bearer <token>` y confirma.

Todos los endpoints autenticados usarán ese token automáticamente durante la sesión.

### Resumen de endpoints (21 en total)

| Módulo | Endpoints |
|---|---|
| Sistema | `GET /health` |
| Usuarios | `POST /login` · `GET /me` · `GET /` · `POST /` |
| Productos | `GET /` · `GET /categorias` · `GET /:id` · `POST /` · `PUT /:id` · `PATCH /:id/desactivar` |
| Ventas | `GET /` · `GET /:id/ticket` · `POST /` · `PATCH /:id/cancelar` · `POST /:id/devolucion` |
| Corte de Caja | `GET /` · `POST /abrir` · `POST /:id/cerrar` · `GET /:id/reporte` |
| Inventario | `POST /entradas` · `POST /ajustes` · `GET /alertas` · `GET /productos/:id/movimientos` |
| Reportes | `GET /ventas` · `GET /inventario` |

---

## 11. Roles y permisos

El sistema tiene dos roles. El middleware `role.js` aplica la restricción tanto en la capa de Express como en las validaciones del controlador, nunca solo en el frontend (RT-10).

| Funcionalidad | Cajero | Administrador |
|---|---|---|
| Iniciar sesión | ✅ | ✅ |
| Ver catálogo de productos | ✅ | ✅ |
| Registrar ventas | ✅ | ✅ |
| Abrir / cerrar turno de caja | ✅ | ✅ |
| Cancelar ventas | — | ✅ |
| Procesar devoluciones | — | ✅ |
| Autorizar descuentos | — | ✅ |
| Gestionar catálogo (crear / editar / desactivar) | — | ✅ |
| Registrar entradas y ajustes de inventario | — | ✅ |
| Ver alertas de stock bajo | — | ✅ |
| Ver historial de movimientos de inventario | — | ✅ |
| Ver historial de turnos de caja | — | ✅ |
| Ver reportes de ventas e inventario | — | ✅ |
| Crear usuarios | — | ✅ |

---

## 12. Módulos del sistema

### Productos (HU-01 a HU-05)
Catálogo con SKU único, categorías y variantes. Las variantes (color, talla) son productos independientes con su propio SKU. La baja es lógica: el historial de ventas se conserva siempre.

### Ventas (HU-06 a HU-11)
Registro de ventas con múltiples métodos de pago (efectivo, tarjeta, mixto). El sistema calcula el cambio en tiempo real, valida el stock antes de confirmar, descuenta el inventario al finalizar y genera el ticket imprimible. Los descuentos requieren autorización explícita de un administrador.

### Inventario (HU-12 a HU-16)
Bitácora inmutable de movimientos: entradas de proveedor, salidas por venta, devoluciones y ajustes manuales. Los ajustes siempre requieren motivo documentado. El stock nunca puede quedar negativo.

### Corte de Caja (HU-17 a HU-20)
Cada cajero tiene un único turno activo. Al cerrar, registra el conteo físico de efectivo. El sistema calcula la diferencia (faltante o sobrante). Si hay faltante, el comentario es obligatorio. El administrador puede consultar el historial de todos los turnos con su desglose por método de pago.

### Reportes (Spec §7)
Dos reportes de gestión: ventas por periodo (total, número de tickets, ticket promedio y producto más vendido) e inventario actual (valor a costo y a precio de venta, productos bajo el mínimo).

---

## Convenciones de código

### Backend

| Elemento | Convención | Ejemplo |
|---|---|---|
| Archivos | `kebab-case` en inglés | `sale-controller.js` |
| Variables y funciones | `camelCase` en inglés | `findOpenByUser()` |
| Comentarios | en español | `// Verifica que no exista un turno abierto` |
| Rutas HTTP | `kebab-case` en español | `POST /api/corte-caja/abrir` |
| Respuestas | envolvente estándar | `{ success: true, data: ... }` |

### Frontend

| Elemento | Convención | Ejemplo |
|---|---|---|
| Componentes | `PascalCase` | `ProductoForm.jsx` |
| Hooks | prefijo `use` | `useVentas.js` |
| Servicios | sufijo `.api.js` | `ventas.api.js` |
| Props booleanas | prefijo `is`/`has` | `isLoading`, `puedeEditar` |
| Manejadores de evento | prefijo `handle` | `handleSubmit` |

---

## Licencia

Uso interno — ITH Sistema y Computación. Todos los derechos reservados.
