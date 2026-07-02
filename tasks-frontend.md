# Plan de Tareas — Frontend
## Sistema de Punto de Venta (POS) para Bisutería

**Versión:** 1.0
**Fecha:** 1 de julio de 2026
**Basado en:** spec.md v1.0, plan.md v1.0
**Stack:** React + Vite + Tailwind CSS
**Estado:** Borrador para revisión

---

## Cómo usar este documento

Cada tarea es atómica (un único resultado verificable, abordable en un solo commit) e incluye:
- **Archivo(s):** ruta exacta dentro de `frontend/src/` según la estructura de `plan.md`.
- **Referencia:** historia(s) de usuario o restricción técnica del `spec.md` que cubre.
- **Criterio de verificación visual (Given/When/Then):** condición observable en el navegador para marcarla completa.

**Convenciones aplicadas (plan.md sección 5.3 y skill-ith-backend.md):**
- Componentes y páginas: `PascalCase` (`ProductoForm.jsx`)
- Hooks personalizados: prefijo `use` (`useProductos.js`)
- Archivos de servicio: `camelCase` con sufijo `.api.js` (`productos.api.js`)
- Props booleanas: prefijo `is`/`has`/`puede` (`isLoading`, `puedeEditar`)
- Manejadores de eventos: prefijo `handle` (`handleSubmit`)
- Comentarios: en español
- Variables y funciones: en inglés camelCase

Las tareas siguen el orden de construcción sugerido: infraestructura → autenticación → módulo de ventas (MVP) → productos → corte de caja → inventario → reportes → calidad transversal.

---

## Fase 0 — Configuración del Proyecto

- [X] **TF0.1 — Inicializar proyecto con Vite**
  Archivo: `frontend/` (raíz)
  Referencia: plan.md sección 2
  Ejecutar `npm create vite@latest frontend -- --template react`, instalar dependencias base: `react-router-dom`, `axios`, `tailwindcss`.
  **Terminado cuando:**
  ```
  Given que se ejecuta `npm run dev` en la carpeta frontend/
  When el navegador abre localhost:5173
  Then se muestra la página de bienvenida de Vite + React sin errores en consola
  ```

- [ ] **TF0.2 — Configurar Tailwind CSS**
  Archivo: `tailwind.config.js`, `src/index.css`
  Referencia: plan.md sección 2, RT-15 (UI táctil)
  Configurar Tailwind con las rutas de contenido correctas y agregar las directivas base en `index.css`.
  **Terminado cuando:**
  ```
  Given que se agrega la clase `bg-blue-500` a cualquier elemento en App.jsx
  When se guarda el archivo
  Then el elemento se muestra con fondo azul en el navegador sin reiniciar el servidor
  ```

- [ ] **TF0.3 — Crear `.env.example` y cargar variables**
  Archivo: `frontend/.env.example`, `frontend/.env`
  Referencia: plan.md sección 6
  Definir `VITE_API_URL` apuntando al backend Express (`http://localhost:4000/api`).
  **Terminado cuando:**
  ```
  Given que `VITE_API_URL` está definida en `.env`
  When se imprime `import.meta.env.VITE_API_URL` en cualquier componente
  Then la consola del navegador muestra la URL correcta del backend
  ```

- [ ] **TF0.4 — Crear cliente HTTP base (`apiClient.js`)**
  Archivo: `src/services/apiClient.js`
  Referencia: plan.md sección 4
  Instancia de Axios con `baseURL` tomada de `VITE_API_URL` e interceptor que adjunta el token JWT del `localStorage` en cada request.
  **Terminado cuando:**
  ```
  Given que el token está guardado en localStorage con la clave "token"
  When cualquier servicio llama a apiClient.get('/productos')
  Then la petición sale con el header Authorization: Bearer <token> visible en la pestaña Network del navegador
  ```

- [ ] **TF0.5 — Configurar React Router y estructura de rutas (`AppRoutes.jsx`)**
  Archivo: `src/routes/AppRoutes.jsx`, `src/App.jsx`
  Referencia: plan.md sección 4
  Definir las rutas: `/login`, `/dashboard`, `/ventas`, `/productos`, `/inventario`, `/corte-caja`, `/reportes`. Cada ruta apunta a un componente placeholder (`<div>Página X</div>`) por ahora.
  **Terminado cuando:**
  ```
  Given que el usuario navega manualmente a /ventas en la barra de direcciones
  When la página carga
  Then se muestra el texto "Página Ventas" sin error 404 ni redirección inesperada
  ```

- [ ] **TF0.6 — Implementar `AuthContext.jsx`**
  Archivo: `src/context/AuthContext.jsx`
  Referencia: HU-21, HU-22, plan.md sección 4
  Context que expone: `usuario` (id, nombreUsuario, rol), `token`, `login(email, password)`, `logout()`. Persiste el token en `localStorage` y lo restaura al recargar la página.
  **Terminado cuando:**
  ```
  Given que el usuario inició sesión previamente
  When recarga el navegador (F5)
  Then sigue autenticado y `usuario.rol` tiene el valor correcto sin volver a la pantalla de login
  ```

- [ ] **TF0.7 — Implementar `ProtectedRoute.jsx`**
  Archivo: `src/routes/ProtectedRoute.jsx`
  Referencia: HU-22, RT-10
  Componente que redirige a `/login` si no hay sesión activa, y a `/dashboard` con un mensaje de error si el rol del usuario no tiene permiso para la ruta solicitada.
  **Terminado cuando:**
  ```
  Given que un cajero ha iniciado sesión
  When navega manualmente a /reportes (ruta solo para administradores)
  Then es redirigido a /dashboard y ve el mensaje "No tiene permisos para esta acción"
  ```

- [ ] **TF0.8 — Implementar `CajaContext.jsx`**
  Archivo: `src/context/CajaContext.jsx`
  Referencia: HU-17, RN-02
  Context que expone el turno de caja activo del usuario (`turnoActivo`, `abrirTurno()`, `cerrarTurno()`). Se consulta al backend al iniciar sesión y se mantiene sincronizado durante la sesión.
  **Terminado cuando:**
  ```
  Given que el cajero tiene un turno abierto en el backend
  When inicia sesión
  Then `turnoActivo` en el contexto tiene el `id_corte` correcto, verificable con console.log temporal
  ```

- [ ] **TF0.9 — Crear componentes comunes: `Button`, `Modal`, `Toast`, `Table`**
  Archivos: `src/components/common/Button/Button.jsx`, `Modal/Modal.jsx`, `Toast/Toast.jsx`, `Table/Table.jsx`
  Referencia: RT-15 (elementos táctiles), RT-16 (usabilidad)
  Componentes genéricos reutilizables. `Button` debe tener variantes `primary`, `secondary`, `danger` y prop `isLoading`. `Toast` muestra notificaciones de éxito/error. `Modal` acepta `isOpen`, `onClose` y `children`. `Table` acepta `columns` y `data`.
  **Terminado cuando:**
  ```
  Given que se renderiza <Button variant="primary" isLoading>Guardar</Button>
  When el componente se muestra en pantalla
  Then el botón está deshabilitado, muestra un spinner y tiene mínimo 44px de altura (apto para táctil)
  ```

- [ ] **TF0.10 — Crear layout principal con navegación lateral (`MainLayout.jsx`)**
  Archivo: `src/components/common/MainLayout/MainLayout.jsx`
  Referencia: RT-15, RT-16, HU-22
  Layout con barra lateral que muestra los módulos accesibles según el rol del usuario. Los ítems de administrador (Inventario, Reportes, Usuarios) se ocultan visualmente para el cajero.
  **Terminado cuando:**
  ```
  Given que un cajero ha iniciado sesión
  When navega a cualquier página
  Then la barra lateral muestra solo: Ventas y Corte de Caja (sin Inventario, Reportes ni Usuarios)

  Given que un administrador ha iniciado sesión
  When navega a cualquier página
  Then la barra lateral muestra todos los módulos disponibles
  ```

---

## Fase 1 — Autenticación (HU-21, HU-22)

- [ ] **TF1.1 — Crear servicio de autenticación (`usuarios.api.js`)**
  Archivo: `src/services/usuarios.api.js`
  Referencia: HU-21
  Función `loginUsuario(email, password)` que llama a `POST /api/usuarios/login` y devuelve `{ token, usuario }`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo y el usuario existe
  When se llama loginUsuario('admin@claudepv.com', 'admin123') desde la consola del navegador
  Then la promesa resuelve con el token y los datos del usuario sin error
  ```

- [ ] **TF1.2 — Crear página de Login (`Login.jsx`)**
  Archivo: `src/pages/Login/Login.jsx`
  Referencia: HU-21
  Formulario con campos `email` y `password`, botón "Iniciar sesión" con estado `isLoading`, y mensaje de error inline (sin revelar si el usuario existe). Al autenticarse exitosamente redirige a `/dashboard`.
  **Terminado cuando:**
  ```
  Given que el usuario está en /login
  When ingresa credenciales correctas y presiona "Iniciar sesión"
  Then el botón muestra un spinner durante la petición y luego redirige a /dashboard

  Given que el usuario ingresa credenciales incorrectas
  When presiona "Iniciar sesión"
  Then aparece el mensaje "Credenciales incorrectas" debajo del formulario sin recargar la página
  ```

- [ ] **TF1.3 — Implementar logout en el layout**
  Archivo: `src/components/common/MainLayout/MainLayout.jsx`
  Referencia: HU-21, RT-09
  Botón "Cerrar sesión" en la barra lateral que llama a `logout()` del `AuthContext`, limpia el token del `localStorage` y redirige a `/login`.
  **Terminado cuando:**
  ```
  Given que el usuario está autenticado en cualquier página
  When presiona "Cerrar sesión"
  Then es redirigido a /login y si presiona el botón Atrás del navegador no puede regresar al dashboard
  ```

- [ ] **TF1.4 — Crear página Dashboard (`Dashboard.jsx`)**
  Archivo: `src/pages/Dashboard/Dashboard.jsx`
  Referencia: HU-21, HU-22
  Página de inicio que muestra: nombre del usuario autenticado, su rol, estado del turno de caja activo (abierto/cerrado) y accesos directos a los módulos disponibles según el rol.
  **Terminado cuando:**
  ```
  Given que el administrador "Admin" ha iniciado sesión
  When navega a /dashboard
  Then ve su nombre, el rol "administrador" y una tarjeta por cada módulo disponible

  Given que hay un turno de caja abierto
  When el cajero está en el dashboard
  Then la tarjeta de Corte de Caja muestra "Turno activo" en verde
  ```

---

## Fase 2 — Módulo de Ventas (HU-06 a HU-11) — MVP

- [ ] **TF2.1 — Crear servicio de ventas (`ventas.api.js`)**
  Archivo: `src/services/ventas.api.js`
  Referencia: HU-06 a HU-11
  Funciones: `crearVenta(payload)`, `cancelarVenta(id)`, `procesarDevolucion(id, items)`, `obtenerTicket(id)`, `listarVentas(filtros)`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo y hay un turno abierto
  When se llama crearVenta({ items: [...], metodoPago: 'efectivo', montoEfectivo: 100 }) desde la consola
  Then la promesa resuelve con los datos de la venta creada incluyendo el id_venta
  ```

- [ ] **TF2.2 — Crear hook `useVentas.js`**
  Archivo: `src/hooks/useVentas.js`
  Referencia: HU-06 a HU-11
  Hook que gestiona el estado del carrito en curso: `items`, `total`, `descuento`, `agregarItem(producto, cantidad)`, `quitarItem(idProducto)`, `cambiarCantidad(idProducto, cantidad)`, `limpiarCarrito()`. Calcula `subtotal` y `total` reactivamente.
  **Terminado cuando:**
  ```
  Given que el hook está en uso en la página de Ventas
  When se llama agregarItem con un producto de precio $50 y cantidad 2
  Then el total se actualiza inmediatamente a $100 sin necesitar recargar
  ```

- [ ] **TF2.3 — Crear `ProductoSearchBar.jsx` para ventas**
  Archivo: `src/components/productos/ProductoSearchBar.jsx`
  Referencia: HU-04, RT-12 (lector de código de barras), RT-15
  Campo de búsqueda que consulta `GET /api/productos?search=` con debounce de 300ms. Muestra resultados en un dropdown con nombre, SKU, precio y stock. Al seleccionar un producto lo agrega al carrito. Compatible con entrada de lector de código de barras (acepta foco y Enter automático).
  **Terminado cuando:**
  ```
  Given que el cajero está en la página de Ventas
  When escribe "arete" en el buscador
  Then aparece un dropdown con los productos que contienen "arete" en menos de 1 segundo

  Given que el stock de un producto es 0
  When ese producto aparece en los resultados
  Then se muestra con etiqueta "Sin stock" y no puede ser seleccionado
  ```

- [ ] **TF2.4 — Crear `CarritoVenta.jsx`**
  Archivo: `src/components/ventas/CarritoVenta.jsx`
  Referencia: HU-06, RN-01
  Lista los productos agregados al carrito con: nombre, precio unitario, selector de cantidad (+ / −), subtotal por línea y botón para eliminar la línea. Muestra el subtotal y total al pie. Botón "Cancelar venta" con confirmación en modal.
  **Terminado cuando:**
  ```
  Given que hay 2 productos en el carrito
  When el cajero presiona "−" en la cantidad del primero hasta llegar a 0
  Then la línea se elimina automáticamente del carrito

  Given que el carrito tiene productos
  When el cajero presiona "Cancelar venta"
  Then aparece un modal de confirmación antes de vaciar el carrito
  ```

- [ ] **TF2.5 — Crear `PagoForm.jsx`**
  Archivo: `src/components/ventas/PagoForm.jsx`
  Referencia: HU-07, HU-08, RN-04
  Formulario que aparece al presionar "Cobrar". Permite seleccionar método de pago (`efectivo`, `tarjeta`, `mixto`). En efectivo muestra campo "Monto recibido" y calcula el cambio en tiempo real. En mixto muestra dos campos. Muestra campo de "ID de administrador que autoriza" si se aplica descuento. Botón "Confirmar pago" deshabilitado si el monto no cubre el total.
  **Terminado cuando:**
  ```
  Given que el total de la venta es $230 y el método es "efectivo"
  When el cajero ingresa $300 en "Monto recibido"
  Then el campo "Cambio a entregar" muestra $70.00 de forma inmediata sin presionar ningún botón

  Given que el monto ingresado es $200 y el total es $230
  When el cajero intenta presionar "Confirmar pago"
  Then el botón permanece deshabilitado y se muestra "El monto es menor al total"
  ```

- [ ] **TF2.6 — Crear página de Ventas (`Ventas.jsx`)**
  Archivo: `src/pages/Ventas/Ventas.jsx`
  Referencia: HU-06 a HU-09, RN-02, RT-15
  Página principal de punto de venta: compone `ProductoSearchBar` + `CarritoVenta` + `PagoForm` en un layout de dos columnas. Verifica al cargar que haya un turno de caja abierto; si no, muestra un aviso con botón para abrir turno. Accesible desde la barra lateral para cajeros y administradores.
  **Terminado cuando:**
  ```
  Given que el cajero no tiene un turno de caja abierto
  When navega a /ventas
  Then ve un aviso "No hay turno de caja abierto" con un botón "Abrir turno" y no puede agregar productos

  Given que hay un turno abierto
  When completa una venta en efectivo
  Then aparece un mensaje de éxito con el folio de la venta y el monto de cambio a entregar
  ```

- [ ] **TF2.7 — Crear `TicketVenta.jsx`**
  Archivo: `src/components/ventas/TicketVenta.jsx`
  Referencia: HU-11, RT-11
  Modal o panel que muestra el ticket tras una venta exitosa: folio, fecha, líneas de productos, subtotal, descuento, total, método de pago y cambio. Botón "Imprimir" que llama a `window.print()` con estilos CSS de impresión aplicados (fuente monoespaciada, sin barra lateral).
  **Terminado cuando:**
  ```
  Given que una venta fue completada exitosamente
  When el sistema muestra el ticket
  Then se ven todos los datos de la venta y el botón "Imprimir" está disponible

  Given que el cajero presiona "Imprimir"
  When se abre el diálogo de impresión del navegador
  Then la vista previa muestra solo el ticket sin la barra lateral ni el encabezado de la app
  ```

- [ ] **TF2.8 — Implementar devolución de venta**
  Archivo: `src/pages/Ventas/Ventas.jsx` (sección de búsqueda de venta por folio) + `src/components/ventas/DevolucionForm.jsx`
  Referencia: HU-10, RN-04
  Campo de búsqueda de venta por folio (solo visible para administradores). Al encontrar la venta muestra sus líneas con checkboxes y campos de cantidad a devolver. Botón "Procesar devolución" que llama al backend. Solo disponible para rol `administrador`.
  **Terminado cuando:**
  ```
  Given que el administrador ingresa un folio de venta válido
  When presiona "Buscar"
  Then se muestran las líneas de esa venta con campos para indicar qué cantidad devolver por producto

  Given que un cajero está en la página de Ventas
  When intenta acceder a la sección de devoluciones
  Then esa sección no es visible en la interfaz
  ```

---

## Fase 3 — Módulo de Corte de Caja (HU-17 a HU-20)

- [ ] **TF3.1 — Crear servicio de corte de caja (`corteCaja.api.js`)**
  Archivo: `src/services/corteCaja.api.js`
  Referencia: HU-17 a HU-20
  Funciones: `abrirTurno(fondoInicial)`, `cerrarTurno(id, payload)`, `obtenerReporte(id)`, `listarTurnos(filtros)`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo y no hay turno abierto
  When se llama abrirTurno(500) desde la consola del navegador
  Then la promesa resuelve con los datos del turno creado incluyendo el id_corte
  ```

- [ ] **TF3.2 — Crear `AperturaCajaForm.jsx`**
  Archivo: `src/components/corte-caja/AperturaCajaForm.jsx`
  Referencia: HU-17
  Formulario con campo "Fondo inicial" (numérico, mínimo $0). Botón "Abrir turno". Muestra error si ya hay un turno abierto.
  **Terminado cuando:**
  ```
  Given que el cajero no tiene turno abierto y navega a /corte-caja
  When ingresa $500 y presiona "Abrir turno"
  Then el sistema confirma con "Turno abierto correctamente" y el dashboard muestra el turno como activo

  Given que el cajero ya tiene un turno abierto
  When intenta abrir otro
  Then ve el mensaje "Ya existe un turno abierto, debe cerrarlo primero" y el formulario está deshabilitado
  ```

- [ ] **TF3.3 — Crear `CierreCajaForm.jsx`**
  Archivo: `src/components/corte-caja/CierreCajaForm.jsx`
  Referencia: HU-18, RN-06
  Muestra el efectivo esperado (calculado) y campo "Efectivo contado" donde el cajero ingresa el resultado del arqueo. Calcula y muestra la diferencia en tiempo real con color: verde (sin diferencia o sobrante), rojo (faltante). Si hay faltante, habilita campo de comentario obligatorio. Botón "Cerrar turno".
  **Terminado cuando:**
  ```
  Given que el efectivo esperado es $1700
  When el cajero ingresa $1650 en "Efectivo contado"
  Then aparece en rojo "Faltante: $50.00" y el campo "Comentario" se vuelve visible y obligatorio

  Given que hay faltante y el cajero no ha escrito el comentario
  When intenta presionar "Cerrar turno"
  Then el botón permanece deshabilitado y se resalta el campo de comentario

  Given que el efectivo contado es $1730
  When el cajero ingresa el valor
  Then aparece en verde "Sobrante: $30.00" y el botón "Cerrar turno" está habilitado sin necesitar comentario
  ```

- [ ] **TF3.4 — Crear `ReporteCorte.jsx`**
  Archivo: `src/components/corte-caja/ReporteCorte.jsx`
  Referencia: HU-19
  Muestra el reporte de un turno cerrado: fondo inicial, desglose por método de pago (efectivo / tarjeta / mixto), efectivo esperado, efectivo contado y diferencia con indicador visual. Botón "Imprimir reporte".
  **Terminado cuando:**
  ```
  Given que el administrador consulta el reporte de un turno cerrado con ventas mixtas
  When la página carga el reporte
  Then se muestran tres filas de desglose (efectivo, tarjeta, mixto) con sus totales y la diferencia al pie
  ```

- [ ] **TF3.5 — Crear página de Corte de Caja (`CorteCaja.jsx`)**
  Archivo: `src/pages/CorteCaja/CorteCaja.jsx`
  Referencia: HU-17 a HU-20
  Página que muestra condicionalmente: `AperturaCajaForm` si no hay turno abierto, o `CierreCajaForm` si hay turno activo. El administrador además ve el historial de turnos anteriores en una tabla con filtro por fecha y enlace al reporte de cada uno.
  **Terminado cuando:**
  ```
  Given que el cajero tiene un turno abierto
  When navega a /corte-caja
  Then ve el formulario de cierre (no el de apertura) con los totales del turno actual

  Given que el administrador navega a /corte-caja
  When la página carga
  Then ve tanto el estado del turno actual como la tabla de historial de turnos anteriores
  ```

---

## Fase 4 — Módulo de Productos (HU-01 a HU-05)

- [ ] **TF4.1 — Crear servicio de productos (`productos.api.js`)**
  Archivo: `src/services/productos.api.js`
  Referencia: HU-01 a HU-05
  Funciones: `listarProductos(filtros)`, `obtenerProducto(id)`, `crearProducto(payload)`, `actualizarProducto(id, payload)`, `desactivarProducto(id)`, `listarCategorias()`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo con productos en la base de datos
  When se llama listarProductos({ search: 'arete' }) desde la consola
  Then la promesa resuelve con un arreglo de productos que contienen "arete" en el nombre
  ```

- [ ] **TF4.2 — Crear hook `useProductos.js`**
  Archivo: `src/hooks/useProductos.js`
  Referencia: HU-01 a HU-05
  Hook que expone: `productos`, `isLoading`, `error`, `buscarProductos(filtros)`, `crearProducto(payload)`, `actualizarProducto(id, payload)`, `desactivarProducto(id)`.
  **Terminado cuando:**
  ```
  Given que el hook se usa en la página de Productos
  When se llama desactivarProducto(id)
  Then la lista se actualiza automáticamente sin recargar la página y el producto desaparece del listado activo
  ```

- [ ] **TF4.3 — Crear `ProductoList.jsx`**
  Archivo: `src/components/productos/ProductoList.jsx`
  Referencia: HU-03, HU-04, HU-05
  Tabla de productos con columnas: SKU, nombre, categoría, precio de venta, stock actual, estado. Filtros por texto y por categoría (dropdown). Paginación de 20 registros por página. Acciones por fila: "Editar" y "Desactivar" (solo para administrador).
  **Terminado cuando:**
  ```
  Given que el administrador está en /productos
  When selecciona la categoría "collares" en el filtro
  Then la tabla muestra solo productos de esa categoría

  Given que un cajero está en /productos
  When la tabla carga
  Then las columnas "Editar" y "Desactivar" no son visibles
  ```

- [ ] **TF4.4 — Crear `ProductoForm.jsx`**
  Archivo: `src/components/productos/ProductoForm.jsx`
  Referencia: HU-01, HU-02, HU-03, RN-09, RN-10
  Formulario reutilizable para crear y editar productos. Campos: SKU, nombre, categoría (dropdown + opción "Nueva categoría"), descripción, precio de venta, costo, stock inicial, stock mínimo. Validación frontend: precio > 0, campos obligatorios resaltados. Muestra el error del backend si el SKU ya existe.
  **Terminado cuando:**
  ```
  Given que el administrador deja el campo "Precio de venta" vacío y presiona "Guardar"
  Then el campo se resalta en rojo con el mensaje "El precio de venta es obligatorio" sin hacer ninguna petición al backend

  Given que el administrador ingresa un SKU que ya existe y presiona "Guardar"
  When el backend responde con error 409
  Then el formulario muestra "El SKU ya existe, ingrese uno diferente" junto al campo SKU
  ```

- [ ] **TF4.5 — Crear página de Productos (`Productos.jsx`)**
  Archivo: `src/pages/Productos/Productos.jsx`
  Referencia: HU-01 a HU-05, HU-22
  Página accesible solo para administradores. Botón "Nuevo producto" que abre `ProductoForm` en un `Modal`. Al seleccionar un producto de la lista abre el mismo `ProductoForm` en modo edición. Botón "Desactivar" con confirmación en modal.
  **Terminado cuando:**
  ```
  Given que el administrador presiona "Nuevo producto"
  When el modal se abre
  Then el formulario aparece en blanco y listo para recibir datos

  Given que el administrador desactiva un producto
  When confirma en el modal de confirmación
  Then el producto desaparece de la lista activa y aparece un Toast "Producto desactivado correctamente"
  ```

---

## Fase 5 — Módulo de Inventario (HU-12 a HU-16)

- [ ] **TF5.1 — Crear servicio de inventario (`inventario.api.js`)**
  Archivo: `src/services/inventario.api.js`
  Referencia: HU-13 a HU-16
  Funciones: `registrarEntrada(payload)`, `registrarAjuste(payload)`, `obtenerAlertas()`, `obtenerMovimientos(idProducto)`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo
  When se llama obtenerAlertas() desde la consola
  Then la promesa resuelve con un arreglo de productos cuyo stock_actual <= stock_minimo
  ```

- [ ] **TF5.2 — Crear `EntradaInventarioForm.jsx`**
  Archivo: `src/components/inventario/EntradaInventarioForm.jsx`
  Referencia: HU-13
  Formulario con: buscador de producto (reutiliza `ProductoSearchBar`), campo cantidad (entero positivo), proveedor, costo unitario, comentario. Muestra el stock actual del producto seleccionado y el stock resultante al completar la entrada.
  **Terminado cuando:**
  ```
  Given que el administrador selecciona el producto "Collar Luna" con stock actual de 5
  When ingresa una cantidad de 20
  Then el campo "Stock resultante" muestra 25 de forma automática antes de guardar
  ```

- [ ] **TF5.3 — Crear `AjusteInventarioForm.jsx`**
  Archivo: `src/components/inventario/AjusteInventarioForm.jsx`
  Referencia: HU-14, RN-03, RN-05
  Formulario con: buscador de producto, campo cantidad (puede ser negativo para merma), selector de motivo (merma / robo / error_conteo / otro) obligatorio, comentario libre. Muestra el stock resultante en tiempo real; si sería negativo lo resalta en rojo y deshabilita el botón de guardar.
  **Terminado cuando:**
  ```
  Given que el producto tiene stock de 3 y el administrador ingresa cantidad -5
  When escribe el valor
  Then el campo "Stock resultante" muestra -2 en rojo y el botón "Guardar ajuste" está deshabilitado

  Given que el administrador no ha seleccionado un motivo
  When intenta guardar
  Then el selector de motivo se resalta con "El motivo es obligatorio" sin hacer la petición
  ```

- [ ] **TF5.4 — Crear `AlertaStockBajo.jsx`**
  Archivo: `src/components/inventario/AlertaStockBajo.jsx`
  Referencia: HU-15
  Banner o panel colapsable que aparece en la parte superior de la página de Inventario (y opcionalmente en el Dashboard del administrador) con la lista de productos en stock bajo. Cada ítem muestra: nombre, stock actual y stock mínimo.
  **Terminado cuando:**
  ```
  Given que hay 3 productos con stock igual o menor a su mínimo
  When el administrador abre la página de Inventario
  Then aparece un banner naranja con el texto "3 productos con stock bajo" y la lista desplegable

  Given que no hay productos con stock bajo
  When la página carga
  Then el banner no se muestra
  ```

- [ ] **TF5.5 — Crear vista de historial de movimientos**
  Archivo: `src/components/inventario/HistorialMovimientos.jsx`
  Referencia: HU-16
  Tabla que muestra los movimientos de un producto: fecha, tipo (entrada / salida / ajuste / devolución), cantidad, stock resultante, motivo/proveedor y usuario responsable. Se abre en un modal desde la lista de productos.
  **Terminado cuando:**
  ```
  Given que el administrador presiona "Ver movimientos" en un producto de la lista
  When el modal abre
  Then se muestran los movimientos ordenados del más reciente al más antiguo con todos los campos correctos
  ```

- [ ] **TF5.6 — Crear página de Inventario (`Inventario.jsx`)**
  Archivo: `src/pages/Inventario/Inventario.jsx`
  Referencia: HU-13 a HU-16, HU-22
  Página accesible solo para administradores. Incluye: `AlertaStockBajo` al tope, tabla de productos con stock actual, botón "Registrar entrada" (abre `EntradaInventarioForm` en modal), botón "Ajustar inventario" (abre `AjusteInventarioForm` en modal), y enlace "Ver movimientos" por producto.
  **Terminado cuando:**
  ```
  Given que un cajero intenta acceder a /inventario directamente por URL
  When el ProtectedRoute evalúa el rol
  Then es redirigido a /dashboard con el mensaje "No tiene permisos para esta acción"

  Given que el administrador registra una entrada de 10 unidades
  When el modal se cierra exitosamente
  Then la tabla se actualiza mostrando el nuevo stock sin recargar la página
  ```

---

## Fase 6 — Módulo de Reportes (Spec §7)

- [ ] **TF6.1 — Crear servicio de reportes (`reportes.api.js`)**
  Archivo: `src/services/reportes.api.js`
  Referencia: spec.md §7
  Funciones: `obtenerReporteVentas(desde, hasta)`, `obtenerReporteInventario()`.
  **Terminado cuando:**
  ```
  Given que el backend está corriendo con ventas registradas
  When se llama obtenerReporteVentas('2026-07-01', '2026-07-31') desde la consola
  Then la promesa resuelve con { totalVentas, numeroTickets, ticketPromedio, productoMasVendido }
  ```

- [ ] **TF6.2 — Crear página de Reportes (`Reportes.jsx`)**
  Archivo: `src/pages/Reportes/Reportes.jsx`
  Referencia: spec.md §7, HU-22
  Página accesible solo para administradores con dos secciones en pestañas:

  **Pestaña "Ventas":** selector de rango de fechas (desde / hasta), botón "Generar", tarjetas con: total vendido, número de tickets, ticket promedio y producto más vendido.

  **Pestaña "Inventario":** tabla con stock por producto, resumen de productos bajo el mínimo, y dos totales: valor a costo y valor a precio de venta.
  **Terminado cuando:**
  ```
  Given que el administrador selecciona un rango de fechas y presiona "Generar"
  When el backend responde
  Then las cuatro tarjetas de resumen muestran los valores correctos y el producto más vendido aparece destacado

  Given que el administrador abre la pestaña "Inventario"
  When la página carga
  Then se muestra el valor total del inventario a costo y a precio de venta, y los productos bajo mínimo aparecen resaltados
  ```

---

## Fase 7 — Calidad Transversal

- [ ] **TF7.1 — Manejo global de errores de API**
  Archivo: `src/services/apiClient.js`
  Referencia: RT-09
  Interceptor de respuestas en Axios que detecta status 401 (sesión expirada), limpia el token del `localStorage` y redirige automáticamente a `/login` con el mensaje "Tu sesión ha expirado".
  **Terminado cuando:**
  ```
  Given que el token del usuario ha expirado en el backend
  When cualquier petición de la app recibe un 401
  Then el usuario es redirigido a /login y ve el mensaje "Tu sesión ha expirado" sin intervención manual
  ```

- [ ] **TF7.2 — Estados de carga y error en todas las páginas**
  Archivos: todas las páginas en `src/pages/`
  Referencia: RT-02, RT-16
  Cada página debe mostrar un skeleton o spinner mientras carga datos, y un mensaje de error con botón "Reintentar" si la petición falla. No debe mostrar pantallas en blanco.
  **Terminado cuando:**
  ```
  Given que la conexión al backend es lenta (simulable con Network throttling en DevTools)
  When el usuario navega a cualquier página
  Then ve un indicador de carga visible antes de que aparezcan los datos

  Given que el backend no responde
  When la página intenta cargar datos
  Then muestra "Error al cargar los datos" con un botón "Reintentar" en vez de una pantalla en blanco
  ```

- [ ] **TF7.3 — Formato de moneda consistente (`formatCurrency.js`)**
  Archivo: `src/utils/formatCurrency.js`
  Referencia: RT-04
  Función `formatCurrency(value)` que formatea números como moneda local (ej. `$1,234.50`) usando `Intl.NumberFormat`. Usada en todos los componentes que muestran precios, totales o cambio.
  **Terminado cuando:**
  ```
  Given que un producto tiene precio_venta de 1234.5
  When se muestra en cualquier componente usando formatCurrency
  Then aparece como "$1,234.50" y nunca como "1234.5" o "$1234.50" (sin separador de miles)
  ```

- [ ] **TF7.4 — Formato de fechas consistente (`formatDate.js`)**
  Archivo: `src/utils/formatDate.js`
  Referencia: RT-16 (legibilidad para personal no técnico)
  Función `formatDate(isoString)` que convierte fechas ISO a formato legible en español (ej. `"1 jul 2026, 14:35"`). Usada en tickets, historial de movimientos y reportes.
  **Terminado cuando:**
  ```
  Given que una venta tiene fecha_venta "2026-07-01T20:35:00Z"
  When se muestra en el ticket usando formatDate
  Then aparece como "1 jul 2026, 14:35" (ajustada a la zona horaria local) y no como el string ISO crudo
  ```

- [ ] **TF7.5 — Responsividad táctil en pantalla de ventas**
  Archivo: `src/pages/Ventas/Ventas.jsx` y componentes hijos
  Referencia: RT-15
  Verificar que en una pantalla de 10 pulgadas (1280×800) todos los elementos interactivos (botones, campos, ítems del carrito) tengan al menos 44px de alto y sean operables sin ratón.
  **Terminado cuando:**
  ```
  Given que la pantalla está configurada a 1280×800 (simulable en DevTools con el modo responsive)
  When el cajero usa solo taps en la pantalla de ventas
  Then puede completar una venta de principio a fin (buscar producto → agregar → cobrar → ticket) sin necesitar teclado ni ratón
  ```

- [ ] **TF7.6 — Crear `README.md` del frontend**
  Archivo: `frontend/README.md`
  Referencia: RT-16
  Documentar: instalación, variables de entorno requeridas, scripts disponibles (`dev`, `build`, `preview`) y descripción de cada página con su ruta y rol requerido.
  **Terminado cuando:**
  ```
  Given que una persona nueva lee solo el README.md
  When sigue las instrucciones desde cero
  Then puede levantar el frontend en modo desarrollo y llegar a la pantalla de login sin consultar otro archivo
  ```

---

## Resumen de Trazabilidad

| Fase | Módulo | Historias cubiertas | Rol mínimo |
|---|---|---|---|
| 0 | Configuración e infraestructura | — | — |
| 1 | Autenticación | HU-21, HU-22 | Cualquiera |
| 2 | Ventas | HU-06 a HU-11 | Cajero |
| 3 | Corte de Caja | HU-17 a HU-20 | Cajero / Admin |
| 4 | Productos | HU-01 a HU-05 | Administrador |
| 5 | Inventario | HU-12 a HU-16 | Administrador |
| 6 | Reportes | Spec §7 | Administrador |
| 7 | Calidad transversal | RT-02, RT-04, RT-09, RT-15, RT-16 | — |

**Nota sobre el orden de fases:** Ventas (Fase 2) se implementa antes que Productos (Fase 4) porque es el módulo de mayor uso diario y define el MVP. El módulo de Productos puede construirse en paralelo desde la Fase 4 porque su API ya está disponible en el backend. Corte de Caja (Fase 3) va antes de Productos porque es prerequisito para poder probar ventas de extremo a extremo en la interfaz.

---

*Fin del documento.*
