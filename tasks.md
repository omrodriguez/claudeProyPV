# Plan de Tareas — Backend
## Sistema de Punto de Venta (POS) para Bisutería

**Versión:** 1.0
**Fecha:** 30 de junio de 2026
**Basado en:** spec.md v1.0, plan.md v1.0
**Estado:** Borrador para revisión

---

## Cómo usar este documento

Cada tarea es atómica (un único resultado verificable, idealmente abordable en un solo commit) e incluye:
- **Referencia:** la(s) historia(s) de usuario, regla(s) de negocio o restricción técnica del `spec.md` que cubre.
- **Criterio de terminado (Definition of Done):** condición objetiva y verificable para marcarla como completa.

Las tareas están agrupadas en fases secuenciales; dentro de cada fase, el orden sugerido es de arriba hacia abajo, pero las tareas de un mismo módulo (ej. todas las de `productos`) pueden hacerse en paralelo entre sí una vez completada la Fase 0.

Casillas `[ ]` para marcar progreso.

---

## Fase 0 — Configuración del Proyecto

- [ ] **T0.1 — Inicializar el repositorio backend**
  Referencia: plan.md sección 3
  Crear la carpeta `backend/`, ejecutar `npm init` y configurar `package.json` con nombre, versión y script `start`/`dev`.
  **Terminado cuando:** existe `backend/package.json` válido y `npm install` se ejecuta sin errores.

- [ ] **T0.2 — Crear estructura de carpetas base**
  Referencia: plan.md sección 3
  Crear todas las carpetas definidas en el árbol del plan (`src/config`, `src/modules/*`, `src/middlewares`, `src/utils`, `tests/*`) con archivos `.gitkeep` donde aún no haya contenido.
  **Terminado cuando:** la estructura de carpetas coincide exactamente con la listada en `plan.md` sección 3, verificable con `tree backend/src`.

- [ ] **T0.3 — Configurar `.gitignore`**
  Referencia: RT-08, RT-09 (no exponer credenciales)
  Excluir `node_modules/`, `.env`, logs y archivos de build.
  **Terminado cuando:** `git status` no muestra `node_modules/` ni `.env` como archivos rastreables tras `npm install`.

- [ ] **T0.4 — Crear `.env.example`**
  Referencia: plan.md sección 6
  Listar (sin valores reales) `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PORT`, `NODE_ENV`.
  **Terminado cuando:** el archivo existe con las cuatro variables documentadas con un comentario de una línea cada una.

- [ ] **T0.5 — Instalar dependencias base**
  Referencia: plan.md sección 2
  Instalar `express`, `@supabase/supabase-js`, `zod`, `dotenv`, `cors`, y como dev-dependencies `nodemon` y el framework de testing elegido (ej. `vitest` o `jest`).
  **Terminado cuando:** todas las dependencias aparecen en `package.json` y `npm install` no reporta errores ni vulnerabilidades críticas.

- [ ] **T0.6 — Configurar carga de variables de entorno (`src/config/env.js`)**
  Referencia: plan.md sección 6
  Implementar carga de `.env` con `dotenv` y validación de que las variables requeridas existan al arrancar; si falta una, el proceso debe fallar con un mensaje claro.
  **Terminado cuando:** al eliminar temporalmente una variable obligatoria de `.env`, el servidor no arranca y muestra un mensaje de error identificando cuál falta.

- [ ] **T0.7 — Configurar cliente de Supabase (`src/config/supabaseClient.js`)**
  Referencia: plan.md sección 2
  Inicializar el cliente de `@supabase/supabase-js` usando `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`, exportado como instancia única reutilizable.
  **Terminado cuando:** un script de prueba simple que importe `supabaseClient` y ejecute una consulta trivial (ej. `select 1`) contra la base de datos responde sin error.

- [ ] **T0.8 — Ejecutar el script SQL como migración inicial en Supabase**
  Referencia: `schema_pos_bisuteria.sql`
  Correr el script completo (`usuarios`, `productos`, `corte_caja`, `ventas`, `detalle_venta`, `movimientos_inventario`) contra el proyecto de Supabase.
  **Terminado cuando:** las seis tablas existen en el editor de tablas de Supabase con sus llaves primarias, foráneas y `CHECK` visibles, y no se reportan errores al ejecutar el script.

- [ ] **T0.9 — Configurar `app.js` con middlewares globales**
  Referencia: plan.md sección 3
  Crear instancia de Express, aplicar `express.json()`, `cors()`, y dejar preparado el punto de montaje de rutas (`/api`).
  **Terminado cuando:** `app.js` exporta la app de Express sin levantar el servidor, y un test básico con `supertest` confirma que `GET /` responde (aunque sea con 404 controlado).

- [ ] **T0.10 — Configurar `server.js` como punto de entrada**
  Referencia: plan.md sección 3
  Importar `app.js`, leer `PORT` desde `env.js` y levantar el servidor HTTP.
  **Terminado cuando:** ejecutar `npm run dev` levanta el servidor en el puerto configurado y la consola muestra un mensaje de confirmación.

- [ ] **T0.11 — Crear endpoint de salud (`GET /api/health`)**
  Referencia: plan.md sección 7, paso 4
  Endpoint simple que responde `{ status: "ok" }` con código 200, sin tocar la base de datos.
  **Terminado cuando:** una petición `GET /api/health` devuelve status 200 y el JSON esperado, verificable con `curl` o un test automatizado.

- [ ] **T0.12 — Implementar middleware de manejo centralizado de errores (`error.middleware.js`)**
  Referencia: plan.md sección 3
  Middleware final de Express que captura errores lanzados en controladores/servicios y responde con un formato JSON consistente (`{ error: { message, code } }`) y el status HTTP apropiado.
  **Terminado cuando:** forzar un error en un endpoint de prueba devuelve una respuesta con el formato esperado y status ≥ 400, en vez de un stack trace crudo o un crash del servidor.

---

## Fase 1 — Autenticación y Usuarios (HU-21, HU-22)

- [ ] **T1.1 — Definir esquema de validación de login (`usuarios.schema.js`)**
  Referencia: HU-21
  Esquema Zod que exige `email`/`nombre_usuario` y `password` no vacíos.
  **Terminado cuando:** enviar un payload sin `password` es rechazado por el esquema con un mensaje de validación específico, verificable con un test unitario.

- [ ] **T1.2 — Implementar `usuarios.service.js`: función de login**
  Referencia: HU-21, RT-08
  Función que delega la autenticación a Supabase Auth y devuelve el JWT y los datos del usuario (incluyendo `rol`) si las credenciales son válidas.
  **Terminado cuando:** un test de integración con credenciales válidas devuelve un token; con credenciales inválidas devuelve un error sin revelar si el usuario existe (alineado con el escenario Given/When/Then de HU-21 en spec.md).

- [ ] **T1.3 — Implementar `POST /api/usuarios/login` (controller + route)**
  Referencia: HU-21
  Endpoint que recibe credenciales, las valida con el esquema (T1.1) y llama al servicio (T1.2).
  **Terminado cuando:** una petición con credenciales correctas responde 200 con el token; una con credenciales incorrectas responde 401 con mensaje genérico.

- [ ] **T1.4 — Implementar middleware de autenticación (`auth.middleware.js`)**
  Referencia: HU-21, RN-08
  Middleware que extrae el JWT del header `Authorization`, lo valida contra Supabase y adjunta `req.usuario` (incluyendo `id` y `rol`) si es válido; responde 401 si falta o es inválido.
  **Terminado cuando:** una petición a una ruta protegida sin token responde 401; con un token válido, `req.usuario` está disponible en el controlador siguiente (verificable con un endpoint de prueba que devuelva `req.usuario`).

- [ ] **T1.5 — Implementar middleware de autorización por rol (`role.middleware.js`)**
  Referencia: HU-22, RN-04, RT-10
  Middleware parametrizable (ej. `requireRole('administrador')`) que verifica `req.usuario.rol` y responde 403 si no coincide.
  **Terminado cuando:** un test simulando un usuario con rol `cajero` contra una ruta protegida con `requireRole('administrador')` responde 403 con el mensaje "No tiene permisos para esta acción" (igual al escenario de HU-22 en spec.md).

- [ ] **T1.6 — Implementar `GET /api/usuarios/me`**
  Referencia: HU-21
  Endpoint protegido que devuelve los datos del usuario autenticado a partir de `req.usuario`.
  **Terminado cuando:** con un token válido, la respuesta incluye `id`, `nombre_usuario` y `rol` correctos; sin token, responde 401.

- [ ] **T1.7 — Implementar `POST /api/usuarios` (alta de usuario, solo administrador)**
  Referencia: HU-22, RN-04
  Endpoint protegido con `requireRole('administrador')` para crear nuevos usuarios (cajeros o administradores).
  **Terminado cuando:** un administrador autenticado puede crear un usuario nuevo (verificable consultando la tabla `usuarios`); un cajero autenticado recibe 403 al intentarlo.

---

## Fase 2 — Módulo de Productos (HU-01 a HU-05, RN-09, RN-10)

- [ ] **T2.1 — Definir esquema de validación de producto (`productos.schema.js`)**
  Referencia: HU-01, RN-09
  Esquema Zod que exige `nombre`, `sku`, `precio_venta > 0`, `costo >= 0`, `stock_actual >= 0`.
  **Terminado cuando:** un test unitario confirma que un payload con `precio_venta = 0` es rechazado y uno válido es aceptado.

- [ ] **T2.2 — Implementar `productos.service.js`: crear producto**
  Referencia: HU-01, RN-10
  Función que inserta el producto en Supabase y captura el error de violación de `UNIQUE (sku)` traduciéndolo a un mensaje de negocio claro.
  **Terminado cuando:** un test de integración que intenta crear dos productos con el mismo SKU recibe un error específico de "SKU duplicado" en el segundo intento (igual al escenario de HU-01 en spec.md).

- [ ] **T2.3 — Implementar `POST /api/productos` (controller + route)**
  Referencia: HU-01
  Endpoint protegido (solo administrador) que valida con el esquema y llama al servicio de creación.
  **Terminado cuando:** una petición válida de un administrador crea el producto y responde 201 con el registro creado; una petición de un cajero responde 403; una con SKU duplicado responde 409 con el mensaje correspondiente.

- [ ] **T2.4 — Implementar `productos.service.js`: editar y desactivar producto**
  Referencia: HU-03
  Funciones para actualizar campos editables de un producto y para cambiar `activo` a `false` sin borrar el registro (preserva historial de ventas).
  **Terminado cuando:** un test confirma que tras "desactivar" un producto, el registro sigue existiendo en la tabla con `activo = false`, y sus ventas pasadas en `detalle_venta` siguen intactas.

- [ ] **T2.5 — Implementar `PUT /api/productos/:id` y `PATCH /api/productos/:id/desactivar`**
  Referencia: HU-03
  Endpoints protegidos (solo administrador) que exponen las funciones de T2.4.
  **Terminado cuando:** ambos endpoints responden 200 con el producto actualizado para un administrador, y 403 para un cajero.

- [ ] **T2.6 — Implementar `productos.service.js`: búsqueda por nombre/SKU/categoría**
  Referencia: HU-04
  Función que consulta productos activos filtrando por coincidencia parcial en `nombre` o `sku`, o exacta en `categoria`.
  **Terminado cuando:** un test con productos de prueba confirma que buscar "arete" devuelve solo los productos cuyo nombre lo contiene, y una búsqueda sin coincidencias devuelve un arreglo vacío (no error).

- [ ] **T2.7 — Implementar `GET /api/productos?search=&categoria=`**
  Referencia: HU-04
  Endpoint accesible para cualquier usuario autenticado (cajero o administrador).
  **Terminado cuando:** una petición con `?search=arete` devuelve únicamente productos coincidentes y activos; un cajero autenticado puede acceder sin recibir 403.

- [ ] **T2.8 — Implementar `GET /api/productos/categorias`**
  Referencia: HU-05
  Endpoint que devuelve la lista de categorías distintas existentes en el catálogo activo.
  **Terminado cuando:** la respuesta contiene una lista de categorías sin duplicados, verificable contra los datos de prueba insertados.

- [ ] **T2.9 — Implementar soporte de variantes de producto**
  Referencia: HU-02
  Confirmar en `productos.service.js` que crear un producto con SKU distinto pero mismo `nombre` base (variante) funciona igual que cualquier alta — no requiere lógica especial dado el modelo de datos actual (cada variante es una fila independiente).
  **Terminado cuando:** un test crea dos productos con nombres similares ("Anillo Plata - Talla 6", "Anillo Plata - Talla 7") y SKUs distintos, y ambos coexisten correctamente en búsquedas y ventas.

---

## Fase 3 — Módulo de Corte de Caja (HU-17 a HU-20, RN-02, RN-06)

> Se implementa antes que Ventas porque toda venta requiere un turno de caja abierto (RN-02).

- [ ] **T3.1 — Definir esquema de apertura de caja (`corteCaja.schema.js`)**
  Referencia: HU-17
  Esquema Zod que exige `fondo_inicial >= 0`.
  **Terminado cuando:** un test confirma que un `fondo_inicial` negativo es rechazado.

- [ ] **T3.2 — Implementar `corteCaja.service.js`: abrir turno**
  Referencia: HU-17
  Función que verifica que el usuario no tenga ya un turno con `estado = 'abierto'` antes de insertar uno nuevo.
  **Terminado cuando:** un test confirma que abrir un segundo turno para el mismo usuario sin cerrar el primero es rechazado con el mensaje "Ya existe un turno abierto, debe cerrarlo primero" (igual al escenario de HU-17 en spec.md).

- [ ] **T3.3 — Implementar `POST /api/corte-caja/abrir`**
  Referencia: HU-17
  Endpoint protegido (cualquier usuario autenticado) que llama al servicio de T3.2.
  **Terminado cuando:** una petición válida crea el turno y responde 201; un segundo intento del mismo usuario sin cerrar responde 409.

- [ ] **T3.4 — Implementar `corteCaja.service.js`: calcular efectivo esperado**
  Referencia: HU-18
  Función que suma `fondo_inicial` + total de ventas en efectivo (incluyendo la porción en efectivo de pagos mixtos) asociadas al turno.
  **Terminado cuando:** un test con ventas de prueba en efectivo y mixtas confirma que el cálculo coincide exactamente con la suma esperada manualmente.

- [ ] **T3.5 — Implementar `corteCaja.service.js`: cerrar turno con arqueo**
  Referencia: HU-18, RN-06
  Función que recibe el conteo físico, calcula `diferencia` (contado - esperado), exige `comentario_diferencia` si hay faltante, y marca el turno como `cerrado`.
  **Terminado cuando:** tres tests confirman los tres escenarios Given/When/Then de HU-18 en spec.md: sin diferencia, con faltante (rechaza el cierre sin comentario), con sobrante (cierra sin bloquear).

- [ ] **T3.6 — Implementar `POST /api/corte-caja/:id/cerrar`**
  Referencia: HU-18
  Endpoint protegido que expone la función de T3.5.
  **Terminado cuando:** los tres escenarios de T3.5 son reproducibles vía petición HTTP con los códigos de estado correctos (200 al cerrar, 400 si falta el comentario obligatorio en caso de faltante).

- [ ] **T3.7 — Implementar `corteCaja.service.js`: reporte de corte desglosado**
  Referencia: HU-19
  Función que devuelve, para un turno dado, el desglose por método de pago, fondo inicial, efectivo esperado, contado y diferencia.
  **Terminado cuando:** un test confirma que el reporte generado para un turno de prueba coincide con los totales calculados manualmente a partir de las ventas asociadas.

- [ ] **T3.8 — Implementar `GET /api/corte-caja/:id/reporte`**
  Referencia: HU-19
  Endpoint protegido (solo administrador) que expone T3.7.
  **Terminado cuando:** un administrador obtiene el reporte con 200; un cajero recibe 403.

- [ ] **T3.9 — Implementar `GET /api/corte-caja?desde=&hasta=`**
  Referencia: HU-20
  Endpoint protegido (solo administrador) que lista cortes de caja históricos, opcionalmente filtrados por rango de fechas.
  **Terminado cuando:** una petición sin filtros devuelve todos los cortes existentes; con `?desde=&hasta=` devuelve solo los que caen en el rango, verificable contra datos de prueba.

---

## Fase 4 — Módulo de Ventas (HU-06 a HU-11, RN-01, RN-02, RN-04)

- [ ] **T4.1 — Definir esquema de creación de venta (`ventas.schema.js`)**
  Referencia: HU-06, HU-07
  Esquema Zod para el payload de venta: arreglo de líneas (`id_producto`, `cantidad`), `metodo_pago` (`efectivo`/`tarjeta`/`mixto`), montos de pago.
  **Terminado cuando:** un test confirma que un payload con `cantidad <= 0` o `metodo_pago` fuera del enum es rechazado.

- [ ] **T4.2 — Implementar `ventas.service.js`: validar disponibilidad de stock**
  Referencia: RN-01
  Función que, antes de confirmar la venta, verifica que cada producto solicitado tenga `stock_actual >= cantidad` solicitada.
  **Terminado cuando:** un test que solicita más unidades de las disponibles es rechazado con un mensaje "Stock insuficiente: N unidades disponibles" (igual al escenario de HU-06 en spec.md), sin alterar ningún dato.

- [ ] **T4.3 — Implementar `ventas.service.js`: verificar turno de caja abierto**
  Referencia: RN-02
  Función que confirma que el usuario tiene un turno con `estado = 'abierto'` antes de permitir registrar la venta.
  **Terminado cuando:** un test que intenta crear una venta sin turno abierto es rechazado con un mensaje claro y código 409/400.

- [ ] **T4.4 — Implementar `ventas.service.js`: cálculo de totales y cambio**
  Referencia: HU-06, HU-08, RT-04
  Función que calcula `subtotal`, aplica `descuento`, calcula `total`, y si el pago es en efectivo calcula `cambio = monto_efectivo - total`, usando precisión decimal (sin `float` directo).
  **Terminado cuando:** un test con un pago de $250 sobre un total de $230 confirma que el cambio calculado es exactamente $20.00, sin errores de redondeo en casos con centavos (ej. $19.99).

- [ ] **T4.5 — Implementar `ventas.service.js`: validar pago insuficiente**
  Referencia: HU-07, HU-08
  Función que rechaza la venta si `monto_efectivo + monto_tarjeta < total`.
  **Terminado cuando:** un test con pago menor al total es rechazado con el mensaje "El monto pagado es menor al total de la venta" (igual al escenario de HU-08 en spec.md).

- [ ] **T4.6 — Implementar `ventas.service.js`: descuento con autorización de administrador**
  Referencia: HU-06, RN-04
  Función que, si la venta incluye `descuento > 0`, exige un `id_usuario_autorizo_descuento` correspondiente a un usuario con rol `administrador`.
  **Terminado cuando:** un test confirma que un descuento sin autorización válida de administrador es rechazado; uno con autorización válida se aplica correctamente.

- [ ] **T4.7 — Implementar `ventas.service.js`: persistencia transaccional de venta + detalle + descuento de stock**
  Referencia: HU-06, HU-12, RN-03, RT-05
  Función que inserta la fila en `ventas`, sus líneas en `detalle_venta`, descuenta `stock_actual` en `productos` y crea el movimiento correspondiente en `movimientos_inventario` (tipo `salida_venta`), todo de forma atómica (si algo falla, no debe quedar stock descontado sin venta registrada, ni viceversa).
  **Terminado cuando:** un test de integración confirma que tras una venta exitosa, las cuatro escrituras (venta, detalle, stock, movimiento) son consistentes entre sí; y que forzar un fallo a mitad del proceso no deja al producto con `stock_actual` descontado sin una venta asociada.

- [ ] **T4.8 — Implementar `POST /api/ventas` (controller + route)**
  Referencia: HU-06, HU-07, HU-08
  Endpoint protegido que encadena validación de esquema (T4.1), stock (T4.2), turno abierto (T4.3), cálculo de totales (T4.4/T4.5) y persistencia (T4.7).
  **Terminado cuando:** los tres escenarios completos de HU-06/07/08 en spec.md son reproducibles vía petición HTTP con los códigos de estado correctos (201 éxito, 400/409 en cada caso de rechazo).

- [ ] **T4.9 — Implementar `ventas.service.js`: cancelar venta**
  Referencia: HU-09
  Función que marca una venta como `cancelada` solo si aún no tiene pago confirmado/finalizado, sin afectar el inventario (porque el stock nunca se descontó en una venta no finalizada).
  **Terminado cuando:** un test confirma que cancelar una venta en curso no genera ningún movimiento en `movimientos_inventario` ni altera `stock_actual`.

- [ ] **T4.10 — Implementar `PATCH /api/ventas/:id/cancelar`**
  Referencia: HU-09
  Endpoint protegido que expone T4.9.
  **Terminado cuando:** una petición sobre una venta cancelable responde 200 y cambia su estado; sobre una venta ya finalizada responde 409.

- [ ] **T4.11 — Implementar `ventas.service.js`: devolución total y parcial**
  Referencia: HU-10, RN-07
  Función (solo administrador) que crea una venta tipo devolución vinculada a `id_venta_original`, reintegra stock de los productos devueltos (creando movimiento `devolucion`) y recalcula el monto a reembolsar de forma proporcional en devoluciones parciales.
  **Terminado cuando:** dos tests confirman los escenarios de HU-10 en spec.md: devolución total reintegra todas las unidades vendidas; devolución parcial reintegra solo el producto seleccionado y calcula el reembolso proporcional correctamente.

- [ ] **T4.12 — Implementar `POST /api/ventas/:id/devolucion`**
  Referencia: HU-10
  Endpoint protegido (solo administrador) que expone T4.11.
  **Terminado cuando:** un administrador puede procesar la devolución con 200; un cajero recibe 403.

- [ ] **T4.13 — Implementar `ventas.service.js`: generación de datos de ticket**
  Referencia: HU-11
  Función que arma la estructura de datos del ticket (líneas, totales, método de pago, fecha, folio) lista para impresión o envío digital, a partir de una venta finalizada.
  **Terminado cuando:** un test confirma que la estructura devuelta incluye todos los campos necesarios para reconstruir el ticket (productos, cantidades, precios, subtotal, descuento, total, cambio, método de pago).

- [ ] **T4.14 — Implementar `GET /api/ventas/:id/ticket`**
  Referencia: HU-11
  Endpoint protegido que expone T4.13.
  **Terminado cuando:** una petición sobre una venta existente devuelve 200 con el JSON del ticket; sobre una venta inexistente devuelve 404.

- [ ] **T4.15 — Implementar `GET /api/ventas` con filtros (fecha, turno, estado)**
  Referencia: HU-19 (soporte), módulo de ventas en general
  Endpoint protegido que lista ventas filtrables por rango de fecha, `id_corte_caja` o `estado`.
  **Terminado cuando:** una petición filtrando por un `id_corte_caja` específico devuelve únicamente las ventas de ese turno, verificable contra datos de prueba.

---

## Fase 5 — Módulo de Inventario (HU-12 a HU-16, RN-03, RN-05)

> HU-12 (descuento automático de stock) ya queda cubierto por T4.7; esta fase cubre el resto.

- [ ] **T5.1 — Definir esquema de entrada de mercancía (`inventario.schema.js`)**
  Referencia: HU-13
  Esquema Zod que exige `id_producto`, `cantidad > 0`, `proveedor`, `costo_unitario >= 0`.
  **Terminado cuando:** un test confirma que una `cantidad <= 0` es rechazada.

- [ ] **T5.2 — Implementar `inventario.service.js`: registrar entrada de mercancía**
  Referencia: HU-13
  Función que incrementa `stock_actual` del producto y crea el movimiento correspondiente (tipo `entrada_compra`) con proveedor, costo y usuario.
  **Terminado cuando:** un test confirma que tras una entrada de 50 unidades, `stock_actual` aumenta exactamente en 50 y queda registrado un movimiento con los datos del proveedor.

- [ ] **T5.3 — Implementar `POST /api/inventario/entradas`**
  Referencia: HU-13
  Endpoint protegido (solo administrador) que expone T5.2.
  **Terminado cuando:** un administrador autenticado registra la entrada con 201; un cajero recibe 403.

- [ ] **T5.4 — Definir esquema de ajuste manual (`inventario.schema.js`)**
  Referencia: HU-14, RN-05
  Esquema Zod que exige `id_producto`, `cantidad` (puede ser negativa), y `motivo` obligatorio no vacío.
  **Terminado cuando:** un test confirma que un payload sin `motivo` es rechazado por el esquema, antes de tocar la base de datos.

- [ ] **T5.5 — Implementar `inventario.service.js`: ajuste manual de inventario**
  Referencia: HU-14, RN-03, RN-05
  Función que aplica el ajuste a `stock_actual`, rechaza la operación si el resultado sería negativo, y crea el movimiento (tipo `ajuste_manual`) con el motivo.
  **Terminado cuando:** dos tests confirman los escenarios de HU-14 en spec.md: ajuste sin motivo es rechazado; ajuste válido con motivo "merma" reduce el stock y queda registrado en el historial.

- [ ] **T5.6 — Implementar `POST /api/inventario/ajustes`**
  Referencia: HU-14
  Endpoint protegido (solo administrador) que expone T5.5.
  **Terminado cuando:** un ajuste válido responde 201; un ajuste que dejaría el stock negativo responde 400/409.

- [ ] **T5.7 — Implementar `inventario.service.js`: detección de stock bajo**
  Referencia: HU-15
  Función que devuelve los productos activos cuyo `stock_actual <= stock_minimo`.
  **Terminado cuando:** un test con productos de prueba en distintos niveles de stock confirma que solo los que están en o por debajo de su mínimo aparecen en el resultado.

- [ ] **T5.8 — Implementar `GET /api/inventario/alertas`**
  Referencia: HU-15
  Endpoint protegido (solo administrador) que expone T5.7.
  **Terminado cuando:** la respuesta refleja exactamente los productos en estado de stock bajo según los datos de prueba.

- [ ] **T5.9 — Implementar `inventario.service.js`: historial de movimientos por producto**
  Referencia: HU-16
  Función que devuelve todos los movimientos de `movimientos_inventario` para un producto dado, ordenados por fecha descendente, incluyendo tipo, cantidad, motivo y usuario responsable.
  **Terminado cuando:** un test confirma que el historial devuelto para un producto con entradas, salidas por venta y ajustes incluye todos los movimientos esperados en el orden correcto.

- [ ] **T5.10 — Implementar `GET /api/inventario/productos/:id/movimientos`**
  Referencia: HU-16
  Endpoint protegido (solo administrador) que expone T5.9.
  **Terminado cuando:** la petición devuelve 200 con el historial completo y correctamente ordenado para un producto de prueba con movimientos variados.

---

## Fase 6 — Reportes (Sección 7 del spec)

- [ ] **T6.1 — Implementar `reportes.service.js`: ventas por periodo**
  Referencia: spec.md sección 7
  Función que calcula total de ventas, número de tickets, ticket promedio y producto más vendido en un rango de fechas dado.
  **Terminado cuando:** un test con ventas de prueba confirma que los cuatro indicadores coinciden con el cálculo manual esperado.

- [ ] **T6.2 — Implementar `GET /api/reportes/ventas?desde=&hasta=`**
  Referencia: spec.md sección 7
  Endpoint protegido (solo administrador) que expone T6.1.
  **Terminado cuando:** la petición devuelve 200 con los cuatro indicadores para el rango solicitado.

- [ ] **T6.3 — Implementar `reportes.service.js`: valor actual del inventario**
  Referencia: spec.md sección 7
  Función que calcula, sobre productos activos, el valor total del inventario a costo y a precio de venta (`SUM(stock_actual * costo)` y `SUM(stock_actual * precio_venta)`).
  **Terminado cuando:** un test con productos de prueba confirma que ambos totales coinciden con el cálculo manual esperado.

- [ ] **T6.4 — Implementar `GET /api/reportes/inventario`**
  Referencia: spec.md sección 7
  Endpoint protegido (solo administrador) que expone T6.3, incluyendo también la lista de productos bajo su mínimo (reutilizando T5.7).
  **Terminado cuando:** la respuesta incluye stock por producto, productos bajo el mínimo y los dos valores totales de inventario.

---

## Fase 7 — Auditoría y Calidad Transversal (RT-06, RT-07)

- [ ] **T7.1 — Implementar utilidad de registro de auditoría (`auditLog.js`)**
  Referencia: RT-06
  Función reutilizable que registra usuario, acción, fecha/hora y valores antes/después para operaciones sensibles (ajustes de inventario, cancelaciones, descuentos, cambios de precio).
  **Terminado cuando:** invocar la función desde un test inserta un registro de auditoría verificable con los campos esperados.

- [ ] **T7.2 — Integrar `auditLog` en las operaciones sensibles ya implementadas**
  Referencia: RT-06
  Agregar la llamada a `auditLog` en: ajuste manual de inventario (T5.5), cancelación de venta (T4.9), devolución (T4.11), edición de precio de producto (T2.4).
  **Terminado cuando:** ejecutar cada una de esas cuatro operaciones en un test genera el registro de auditoría correspondiente con los valores antes/después correctos.

- [ ] **T7.3 — Documentar estrategia de respaldo de base de datos**
  Referencia: RT-07
  Verificar y documentar en el `README.md` del backend la configuración de backups automáticos de Supabase (frecuencia, retención).
  **Terminado cuando:** el `README.md` describe explícitamente la frecuencia de respaldo configurada y dónde se puede verificar/restaurar desde el panel de Supabase.

- [ ] **T7.4 — Cobertura de pruebas automatizadas por módulo**
  Referencia: calidad general del backend
  Confirmar que cada servicio (`productos`, `ventas`, `inventario`, `corte-caja`, `usuarios`, `reportes`) tiene al menos un test por cada escenario Given/When/Then descrito en `spec.md` sección 4.
  **Terminado cuando:** ejecutar el comando de test (`npm test`) corre sin fallos y el reporte de cobertura muestra que cada archivo `*.service.js` tiene pruebas asociadas en `tests/`.

- [ ] **T7.5 — Documentar la API en `README.md`**
  Referencia: mantenibilidad general (RT-16)
  Listar todos los endpoints implementados con método, ruta, rol requerido y un ejemplo de payload/respuesta.
  **Terminado cuando:** el `README.md` del backend permite a una persona nueva entender qué endpoints existen y cómo invocarlos sin leer el código fuente.

---

## Resumen de Trazabilidad

| Fase | Módulo | Historias cubiertas |
|---|---|---|
| 0 | Configuración | — (infraestructura) |
| 1 | Usuarios | HU-21, HU-22 |
| 2 | Productos | HU-01 a HU-05 |
| 3 | Corte de Caja | HU-17 a HU-20 |
| 4 | Ventas | HU-06 a HU-11 |
| 5 | Inventario | HU-12 a HU-16 |
| 6 | Reportes | Sección 7 del spec |
| 7 | Auditoría y calidad | RT-06, RT-07, RT-16 |

**Nota sobre el orden de fases:** Corte de Caja (Fase 3) se implementa antes que Ventas (Fase 4) porque toda venta depende de un turno abierto (RN-02). Dentro de cada fase, las tareas siguen el orden: esquema de validación → lógica de servicio → endpoint HTTP, consistente con las convenciones de capas definidas en `plan.md` sección 3.1.

---

*Fin del documento.*
