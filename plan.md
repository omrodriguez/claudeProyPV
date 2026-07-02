# Plan Técnico de Implementación
## Sistema de Punto de Venta (POS) para Bisutería

**Versión:** 1.0
**Fecha:** 30 de junio de 2026
**Basado en:** spec.md v1.0
**Estado:** Borrador para revisión

---

## 1. Propósito de este documento

Este documento traduce los requerimientos definidos en `spec.md` en decisiones técnicas concretas: stack tecnológico, organización del código y convenciones de nombres. Sirve como referencia para cualquier persona (o agente) que empiece a escribir código del proyecto, de modo que la estructura sea predecible y consistente desde el primer commit.

No incluye código de implementación; eso corresponde a las siguientes fases del proyecto.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Justificación |
|---|---|---|
| **Backend** | Node.js + Express | API REST simple, gran ecosistema, curva de aprendizaje baja para mantenimiento futuro (alineado con RT-16) |
| **Frontend** | React + Vite | SPA reactiva con recarga rápida en desarrollo; Vite da builds ligeros adecuados para una terminal táctil (RT-15) |
| **Base de datos / Backend-as-a-Service** | Supabase (PostgreSQL administrado) | Reutiliza el modelo de datos ya definido (`schema_pos_bisuteria.sql`), incluye autenticación, políticas de fila (RLS) y API auto-generada |
| **Autenticación** | Supabase Auth | Cubre HU-21 (login) y RT-08 (hash seguro de contraseñas) sin reinventar la rueda |
| **Estilos** | CSS Modules o Tailwind CSS *(a decidir en kickoff de frontend)* | Mantener bajo acoplamiento visual y soporte para pantallas táctiles |
| **Cliente HTTP** | Axios o `fetch` nativo | Comunicación frontend → backend |
| **Validación de esquemas** | Zod (backend) | Validar payloads antes de tocar la base de datos (refuerza RN-01, RN-09, RN-10, RT-10) |
| **ORM / Query builder** | Supabase JS Client (`@supabase/supabase-js`) | Acceso directo a PostgreSQL desde el backend sin capa ORM adicional, manteniendo el control sobre las restricciones SQL ya definidas |
| **Control de versiones** | Git + GitHub | Estándar de la industria |
| **Gestor de paquetes** | npm | Default de Node.js, sin dependencias adicionales de tooling |

### 2.1 Notas de arquitectura

- El backend en Express actúa como capa intermedia entre el frontend y Supabase: centraliza la lógica de negocio (cálculo de cambio, validación de stock, reglas de corte de caja) en vez de dejar que el frontend hable directo con la base de datos. Esto refuerza **RT-10** (las reglas de permisos y validaciones no deben depender solo del frontend).
- Supabase Auth emite un JWT que el backend valida en cada request para determinar el usuario y su rol (`cajero` / `administrador`), cumpliendo **HU-22** y **RN-04**.
- Los montos monetarios se manejan como `NUMERIC` en PostgreSQL (ya definido en el script SQL) y como tipo `number` con redondeo controlado en JS, o alternativamente en centavos enteros, para cumplir **RT-04**.
- Este plan asume conexión a internet disponible (Supabase es un servicio en la nube). El punto **RT-01** (modo offline-first) sigue pendiente de confirmación con el cliente según `spec.md` sección 8; si se confirma como requisito, se necesitará evaluar una capa de sincronización local (ej. IndexedDB + cola de sincronización), lo cual está fuera del alcance de este plan v1.

---

## 3. Estructura de Carpetas — Backend

```
backend/
├── src/
│   ├── config/
│   │   ├── supabaseClient.js       # Inicialización del cliente de Supabase
│   │   └── env.js                  # Carga y validación de variables de entorno
│   │
│   ├── modules/
│   │   ├── productos/
│   │   │   ├── productos.routes.js
│   │   │   ├── productos.controller.js
│   │   │   ├── productos.service.js
│   │   │   └── productos.schema.js     # Validaciones Zod (HU-01 a HU-05)
│   │   │
│   │   ├── ventas/
│   │   │   ├── ventas.routes.js
│   │   │   ├── ventas.controller.js
│   │   │   ├── ventas.service.js
│   │   │   └── ventas.schema.js        # HU-06 a HU-11
│   │   │
│   │   ├── inventario/
│   │   │   ├── inventario.routes.js
│   │   │   ├── inventario.controller.js
│   │   │   ├── inventario.service.js
│   │   │   └── inventario.schema.js    # HU-12 a HU-16
│   │   │
│   │   ├── corte-caja/
│   │   │   ├── corteCaja.routes.js
│   │   │   ├── corteCaja.controller.js
│   │   │   ├── corteCaja.service.js
│   │   │   └── corteCaja.schema.js     # HU-17 a HU-20
│   │   │
│   │   ├── usuarios/
│   │   │   ├── usuarios.routes.js
│   │   │   ├── usuarios.controller.js
│   │   │   ├── usuarios.service.js
│   │   │   └── usuarios.schema.js      # HU-21, HU-22
│   │   │
│   │   └── reportes/
│   │       ├── reportes.routes.js
│   │       ├── reportes.controller.js
│   │       └── reportes.service.js     # Sección 7 del spec
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js          # Verifica JWT de Supabase
│   │   ├── role.middleware.js          # Restringe por rol (RN-04, HU-22)
│   │   ├── error.middleware.js         # Manejo centralizado de errores
│   │   └── validate.middleware.js      # Aplica los esquemas Zod a cada ruta
│   │
│   ├── utils/
│   │   ├── logger.js
│   │   ├── currency.js                 # Helpers de precisión decimal (RT-04)
│   │   └── auditLog.js                 # Registro de auditoría (RT-06)
│   │
│   ├── app.js                          # Configuración de Express (middlewares globales, rutas)
│   └── server.js                       # Punto de entrada: arranca el servidor HTTP
│
├── tests/
│   ├── productos/
│   ├── ventas/
│   ├── inventario/
│   └── corte-caja/
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

### 3.1 Convención de capas dentro de cada módulo

| Archivo | Responsabilidad |
|---|---|
| `*.routes.js` | Define endpoints y los conecta con su controlador; no contiene lógica de negocio |
| `*.controller.js` | Recibe el request, llama al servicio correspondiente y da forma a la respuesta HTTP |
| `*.service.js` | Contiene la lógica de negocio y las llamadas a Supabase; aquí viven las reglas de negocio (RN-01 a RN-10) |
| `*.schema.js` | Define los esquemas de validación de entrada con Zod |

---

## 4. Estructura de Carpetas — Frontend

```
frontend/
├── public/
│   └── favicon.svg
│
├── src/
│   ├── assets/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── common/                     # Componentes genéricos reutilizables
│   │   │   ├── Button/
│   │   │   ├── Modal/
│   │   │   ├── Table/
│   │   │   └── Toast/
│   │   │
│   │   ├── productos/
│   │   │   ├── ProductoForm.jsx
│   │   │   ├── ProductoList.jsx
│   │   │   └── ProductoSearchBar.jsx   # HU-04
│   │   │
│   │   ├── ventas/
│   │   │   ├── CarritoVenta.jsx
│   │   │   ├── PagoForm.jsx            # HU-07, HU-08
│   │   │   └── TicketVenta.jsx         # HU-11
│   │   │
│   │   ├── inventario/
│   │   │   ├── AjusteInventarioForm.jsx  # HU-14
│   │   │   ├── EntradaInventarioForm.jsx # HU-13
│   │   │   └── AlertaStockBajo.jsx       # HU-15
│   │   │
│   │   └── corte-caja/
│   │       ├── AperturaCajaForm.jsx    # HU-17
│   │       ├── CierreCajaForm.jsx      # HU-18
│   │       └── ReporteCorte.jsx        # HU-19
│   │
│   ├── pages/
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   ├── Productos/
│   │   ├── Ventas/
│   │   ├── Inventario/
│   │   ├── CorteCaja/
│   │   └── Reportes/
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useProductos.js
│   │   ├── useVentas.js
│   │   └── useCorteCaja.js
│   │
│   ├── services/
│   │   ├── apiClient.js                # Instancia base de Axios/fetch con baseURL
│   │   ├── productos.api.js
│   │   ├── ventas.api.js
│   │   ├── inventario.api.js
│   │   └── corteCaja.api.js
│   │
│   ├── context/
│   │   ├── AuthContext.jsx             # Sesión y rol del usuario activo
│   │   └── CajaContext.jsx             # Turno de caja activo
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx
│   │   └── ProtectedRoute.jsx          # Restringe rutas por rol (HU-22)
│   │
│   ├── utils/
│   │   ├── formatCurrency.js
│   │   └── formatDate.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 5. Convenciones de Nombres

### 5.1 General

| Elemento | Convención | Ejemplo |
|---|---|---|
| Carpetas | `kebab-case` | `corte-caja/` |
| Archivos JS/JSX no-componente | `camelCase` | `productos.service.js`, `formatCurrency.js` |
| Componentes React (archivo y función) | `PascalCase` | `ProductoForm.jsx` |
| Variables y funciones | `camelCase` | `calcularCambio()`, `stockActual` |
| Constantes globales | `UPPER_SNAKE_CASE` | `MAX_DESCUENTO_PERMITIDO` |
| Clases (si se usan) | `PascalCase` | `InventarioService` |

### 5.2 Backend específico

| Elemento | Convención | Ejemplo |
|---|---|---|
| Rutas HTTP | `kebab-case`, en plural, en español (consistente con el dominio del negocio) | `GET /api/productos`, `POST /api/corte-caja/abrir` |
| Nombres de columnas en BD | `snake_case` (ya definido en el script SQL) | `precio_venta`, `stock_actual` |
| Variables que mapean filas de BD en JS | `camelCase`, transformadas en la capa de servicio | `precioVenta`, `stockActual` |
| Middlewares | sufijo `.middleware.js` | `auth.middleware.js` |
| Archivos de prueba | sufijo `.test.js`, mismo nombre que el archivo probado | `ventas.service.test.js` |
| Variables de entorno | `UPPER_SNAKE_CASE` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |

### 5.3 Frontend específico

| Elemento | Convención | Ejemplo |
|---|---|---|
| Componentes | `PascalCase`, un componente por archivo | `TicketVenta.jsx` |
| Custom hooks | prefijo `use` + `camelCase` | `useCorteCaja.js` |
| Archivos de contexto | sufijo `Context` | `AuthContext.jsx` |
| Archivos de páginas | `PascalCase`, igual al nombre de la ruta | `pages/Inventario/Inventario.jsx` |
| Props booleanas | prefijo `is`/`has`/`puede` | `isLoading`, `puedeEditar` |
| Manejadores de eventos | prefijo `handle` | `handleSubmit`, `handleCambioCantidad` |
| Archivos de estilos (si CSS Modules) | mismo nombre que el componente + `.module.css` | `ProductoForm.module.css` |

### 5.4 Identificadores de dominio (alineados con HU y RN del spec)

Para mantener trazabilidad entre el spec y el código, se recomienda:

- Nombrar funciones de servicio reflejando la historia de usuario que implementan cuando no sea obvio por contexto, por ejemplo `registrarEntradaMercancia()` para HU-13, `ajustarInventarioManual()` para HU-14.
- Incluir el ID de la regla de negocio como comentario junto a la validación correspondiente en el código, por ejemplo `// RN-03: el stock no puede quedar negativo`.
- Usar los mismos nombres de entidad que en el modelo de datos (`producto`, `venta`, `detalleVenta`, `corteCaja`, `movimientoInventario`, `usuario`) de forma consistente en rutas, servicios y componentes, evitando sinónimos (no mezclar "artículo" y "producto", por ejemplo).

---

## 6. Variables de Entorno (resumen)

| Variable | Ubicación | Descripción |
|---|---|---|
| `SUPABASE_URL` | backend, frontend | URL del proyecto Supabase |
| `SUPABASE_ANON_KEY` | frontend | Llave pública para el cliente de Supabase en el navegador |
| `SUPABASE_SERVICE_ROLE_KEY` | backend (solo backend, nunca expuesta al frontend) | Llave con permisos elevados para operaciones administrativas y bypass de RLS cuando sea necesario |
| `PORT` | backend | Puerto del servidor Express |
| `NODE_ENV` | backend | `development` / `production` |

---

## 7. Próximos Pasos

1. Confirmar con el equipo si se usará Tailwind CSS o CSS Modules antes de iniciar el frontend.
2. Configurar el proyecto en Supabase y ejecutar `schema_pos_bisuteria.sql` como migración inicial.
3. Definir las políticas de Row Level Security (RLS) en Supabase para reforzar a nivel de base de datos las restricciones de rol ya contempladas en `role.middleware.js` (refuerzo adicional de RT-10).
4. Inicializar ambos repositorios (`backend/`, `frontend/`) con la estructura aquí definida y un primer endpoint/página de prueba ("health check").
5. Priorizar la implementación según el MVP sugerido en `spec.md` sección 9 (HU-01, 04, 06, 07, 12, 17, 18).

---

*Fin del documento.*
