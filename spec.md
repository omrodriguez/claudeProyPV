# Especificación de Requerimientos
## Sistema de Punto de Venta (POS) para Bisutería

**Versión:** 1.0
**Fecha:** 29 de junio de 2026
**Autor:** Analista de Requerimientos
**Estado:** Borrador para revisión

---

## 1. Resumen Ejecutivo

Este documento especifica los requerimientos funcionales y técnicos para un sistema de punto de venta (POS) orientado a un negocio de bisutería (joyería de fantasía, accesorios). El sistema debe permitir la gestión de catálogo de productos, registro de ventas, control de inventario en tiempo real y generación de cortes de caja por turno/día.

### 1.1 Alcance

Incluye:
- Gestión de productos (alta, baja, modificación, categorías, variantes)
- Registro de ventas (mostrador, múltiples formas de pago)
- Control de inventario (entradas, salidas, ajustes, alertas de stock bajo)
- Corte de caja (apertura, cierre, arqueo, reportes)
- Gestión básica de usuarios y roles (cajero, administrador)

No incluye (fuera de alcance en esta versión):
- Comercio electrónico / venta en línea
- Facturación fiscal electrónica (CFDI u equivalente) — se contempla como extensión futura
- Manejo de múltiples sucursales (se asume sucursal única en v1)
- Programa de lealtad / puntos para clientes

### 1.2 Glosario

| Término | Definición |
|---|---|
| SKU | Identificador único de producto (Stock Keeping Unit) |
| Corte de caja | Proceso de cierre que concilia ventas registradas contra efectivo/medios de pago físicos |
| Arqueo | Conteo físico de efectivo en caja |
| Variante | Versión de un producto que difiere en atributo (color, talla de anillo, material) |
| Merma | Pérdida de inventario por daño, robo o extravío |

---

## 2. Actores del Sistema

| Actor | Descripción |
|---|---|
| **Cajero/Vendedor** | Usuario que opera el punto de venta: registra ventas, consulta productos, abre/cierra su turno de caja |
| **Administrador** | Usuario con acceso completo: gestiona catálogo, inventario, usuarios, ve reportes globales y autoriza ajustes/cancelaciones |
| **Sistema** | Componente automatizado que valida stock, calcula totales, genera alertas y registra auditoría |

---

## 3. Historias de Usuario

Las historias siguen el formato: *Como [actor], quiero [acción], para [beneficio]*.

### 3.1 Módulo de Productos

**HU-01 — Alta de producto**
Como administrador, quiero registrar un nuevo producto con nombre, SKU, categoría, precio de venta, costo y stock inicial, para mantener el catálogo actualizado.

**HU-02 — Variantes de producto**
Como administrador, quiero definir variantes de un mismo producto (color, material, tamaño) con su propio SKU y stock, para vender artículos similares con atributos distintos sin duplicar el producto base.

**HU-03 — Edición y baja de producto**
Como administrador, quiero editar o desactivar un producto existente, para corregir errores o retirar artículos descontinuados sin perder el historial de ventas asociado.

**HU-04 — Búsqueda y consulta de productos**
Como cajero, quiero buscar productos por nombre, SKU o categoría durante una venta, para encontrarlos rápidamente sin memorizar códigos.

**HU-05 — Categorización**
Como administrador, quiero organizar productos en categorías (aretes, collares, pulseras, anillos, etc.), para facilitar la búsqueda y los reportes por línea de producto.

### 3.2 Módulo de Ventas

**HU-06 — Registrar una venta**
Como cajero, quiero agregar productos a una venta, ajustar cantidades y aplicar descuentos autorizados, para cobrar correctamente al cliente.

**HU-07 — Métodos de pago múltiples**
Como cajero, quiero registrar el pago de una venta en efectivo, tarjeta o pago mixto, para reflejar la forma real en que el cliente pagó.

**HU-08 — Cálculo automático de cambio**
Como cajero, quiero que el sistema calcule el cambio a entregar cuando el pago es en efectivo, para evitar errores de cálculo manual.

**HU-09 — Cancelación de venta**
Como cajero, quiero cancelar una venta antes de finalizarla, para corregir errores sin afectar el inventario.

**HU-10 — Devolución de venta**
Como administrador, quiero registrar la devolución total o parcial de una venta ya finalizada, para reintegrar el stock y ajustar la caja correspondiente.

**HU-11 — Ticket de venta**
Como cajero, quiero generar e imprimir (o enviar digitalmente) un ticket de venta, para entregar comprobante al cliente.

### 3.3 Módulo de Inventario

**HU-12 — Descuento automático de stock**
Como sistema, quiero descontar automáticamente el stock de cada producto al finalizar una venta, para mantener el inventario sincronizado en tiempo real.

**HU-13 — Entrada de mercancía**
Como administrador, quiero registrar entradas de inventario (compras a proveedor), para incrementar el stock disponible con trazabilidad de origen y costo.

**HU-14 — Ajuste manual de inventario**
Como administrador, quiero ajustar manualmente el stock de un producto (por merma, error de conteo o extravío), indicando un motivo obligatorio, para mantener el inventario preciso y auditable.

**HU-15 — Alertas de stock bajo**
Como administrador, quiero recibir una alerta visual cuando el stock de un producto llegue a su nivel mínimo configurado, para reabastecer a tiempo.

**HU-16 — Historial de movimientos de inventario**
Como administrador, quiero consultar el historial completo de movimientos (entradas, salidas, ajustes) de un producto, para auditar discrepancias.

### 3.4 Módulo de Corte de Caja

**HU-17 — Apertura de caja**
Como cajero, quiero abrir mi turno de caja registrando un monto inicial de efectivo (fondo), para iniciar operaciones con un punto de partida conocido.

**HU-18 — Cierre y corte de caja**
Como cajero, quiero cerrar mi turno realizando un arqueo (conteo físico de efectivo) que el sistema compare contra lo esperado según ventas registradas, para detectar faltantes o sobrantes.

**HU-19 — Reporte de corte de caja**
Como administrador, quiero generar un reporte de corte de caja por turno o por día, desglosado por método de pago, para conciliar ingresos.

**HU-20 — Historial de cortes**
Como administrador, quiero consultar el historial de cortes de caja anteriores, para análisis de tendencias y auditoría.

### 3.5 Módulo de Usuarios y Seguridad

**HU-21 — Autenticación**
Como usuario (cajero o administrador), quiero iniciar sesión con credenciales propias, para que cada acción quede asociada a un responsable.

**HU-22 — Roles y permisos**
Como administrador, quiero que el sistema restrinja acciones sensibles (cancelaciones, ajustes de inventario, reportes globales) solo a usuarios con rol de administrador, para evitar manipulaciones no autorizadas.

---

## 4. Criterios de Aceptación (Given/When/Then)

### HU-01 — Alta de producto

```gherkin
Escenario: Alta exitosa de producto
  Given que el administrador ha iniciado sesión
  And se encuentra en el módulo de catálogo de productos
  When ingresa nombre, SKU único, categoría, precio de venta, costo y stock inicial
  And presiona "Guardar"
  Then el sistema crea el producto con estado "activo"
  And el producto queda disponible para búsqueda en el módulo de ventas
  And se registra la fecha y el usuario que lo creó

Escenario: Intento de alta con SKU duplicado
  Given que el administrador está creando un nuevo producto
  When ingresa un SKU que ya existe en el catálogo
  And presiona "Guardar"
  Then el sistema rechaza la operación
  And muestra el mensaje "El SKU ya existe, ingrese uno diferente"
  And no se crea ningún registro nuevo

Escenario: Intento de alta con campos obligatorios vacíos
  Given que el administrador está creando un nuevo producto
  When deja vacío el campo "precio de venta" y presiona "Guardar"
  Then el sistema impide guardar
  And resalta el campo faltante con un mensaje de validación
```

### HU-04 — Búsqueda de productos

```gherkin
Escenario: Búsqueda por nombre con resultados
  Given que el cajero está en la pantalla de ventas
  When escribe "arete" en el buscador
  Then el sistema muestra todos los productos activos cuyo nombre contenga "arete"
  And cada resultado muestra nombre, precio y stock disponible

Escenario: Búsqueda sin resultados
  Given que el cajero está en la pantalla de ventas
  When escribe un término que no coincide con ningún producto
  Then el sistema muestra el mensaje "No se encontraron productos"
```

### HU-06 — Registrar una venta

```gherkin
Escenario: Agregar producto con stock disponible
  Given que el cajero tiene una venta en curso
  And el producto "Collar Luna" tiene 5 unidades en stock
  When agrega 2 unidades de "Collar Luna" a la venta
  Then el sistema añade la línea a la venta con el subtotal calculado
  And el total de la venta se actualiza automáticamente

Escenario: Intento de agregar producto sin stock suficiente
  Given que el producto "Pulsera Coral" tiene 0 unidades en stock
  When el cajero intenta agregarlo a la venta
  Then el sistema impide agregar el producto
  And muestra el mensaje "Stock insuficiente: 0 unidades disponibles"

Escenario: Aplicar descuento autorizado
  Given que el cajero tiene una venta en curso con total de $500
  When aplica un descuento del 10% con autorización de un administrador
  Then el sistema recalcula el total a $450
  And registra el descuento aplicado y quién lo autorizó
```

### HU-07 / HU-08 — Pagos y cambio

```gherkin
Escenario: Pago en efectivo con cambio
  Given que una venta tiene un total de $230
  When el cajero registra un pago en efectivo de $250
  Then el sistema calcula y muestra un cambio de $20
  And la venta se marca como "pagada"

Escenario: Pago mixto
  Given que una venta tiene un total de $400
  When el cajero registra $200 en efectivo y $200 con tarjeta
  Then el sistema valida que la suma de los pagos sea igual al total
  And registra ambos métodos de pago de forma separada para el corte de caja

Escenario: Pago insuficiente
  Given que una venta tiene un total de $300
  When el cajero registra un pago total de $250
  Then el sistema no permite finalizar la venta
  And muestra el mensaje "El monto pagado es menor al total de la venta"
```

### HU-09 — Cancelación de venta

```gherkin
Escenario: Cancelar venta antes de finalizar
  Given que el cajero tiene una venta en curso sin pago registrado
  When selecciona "Cancelar venta" y confirma la acción
  Then el sistema descarta la venta sin afectar el inventario
  And la venta no aparece en los reportes de ventas finalizadas
```

### HU-10 — Devolución de venta

```gherkin
Escenario: Devolución total con reintegro de stock
  Given que existe una venta finalizada con 3 unidades de "Anillo Plata"
  And el administrador tiene permisos para procesar devoluciones
  When registra la devolución total de esa venta
  Then el sistema reintegra 3 unidades de "Anillo Plata" al inventario
  And genera un registro de devolución vinculado a la venta original
  And ajusta el corte de caja del día correspondiente

Escenario: Devolución parcial
  Given que una venta finalizada incluye 2 productos distintos
  When el administrador selecciona solo uno de los productos para devolver
  Then el sistema reintegra al stock únicamente el producto seleccionado
  And recalcula el monto a reembolsar de forma proporcional
```

### HU-12 — Descuento automático de stock

```gherkin
Escenario: Stock se actualiza al finalizar venta
  Given que el producto "Aretes Plumas" tiene 10 unidades en stock
  When se finaliza una venta que incluye 3 unidades de "Aretes Plumas"
  Then el stock del producto se actualiza a 7 unidades
  And se genera un movimiento de inventario tipo "salida por venta"
```

### HU-13 — Entrada de mercancía

```gherkin
Escenario: Registrar entrada de inventario
  Given que el administrador está en el módulo de inventario
  When registra una entrada de 50 unidades de "Collar Luna" con proveedor y costo unitario
  Then el sistema incrementa el stock del producto en 50 unidades
  And registra el movimiento con fecha, proveedor, costo y usuario responsable
```

### HU-14 — Ajuste manual de inventario

```gherkin
Escenario: Ajuste por merma con motivo obligatorio
  Given que el administrador detecta una discrepancia en el stock de "Pulsera Coral"
  When intenta registrar un ajuste de -2 unidades sin especificar motivo
  Then el sistema rechaza el ajuste
  And solicita seleccionar o escribir un motivo (merma, robo, error de conteo, otro)

Escenario: Ajuste exitoso
  Given que el administrador registra un ajuste de -2 unidades con motivo "merma"
  When confirma la operación
  Then el stock se reduce en 2 unidades
  And se guarda el movimiento en el historial de inventario con el motivo indicado
```

### HU-15 — Alertas de stock bajo

```gherkin
Escenario: Alerta cuando el stock alcanza el mínimo
  Given que el producto "Anillo Plata" tiene configurado un stock mínimo de 5
  And su stock actual es de 6 unidades
  When se finaliza una venta de 1 unidad
  Then el stock queda en 5 unidades
  And el sistema muestra una alerta visual de "stock bajo" para ese producto
```

### HU-17 — Apertura de caja

```gherkin
Escenario: Apertura exitosa de turno
  Given que el cajero ha iniciado sesión y no tiene un turno abierto
  When registra un fondo inicial de $500 y confirma la apertura
  Then el sistema crea un nuevo turno de caja con estado "abierto"
  And asocia todas las ventas posteriores a ese turno

Escenario: Intento de apertura con turno ya abierto
  Given que el cajero ya tiene un turno de caja abierto
  When intenta abrir un nuevo turno
  Then el sistema lo impide
  And muestra el mensaje "Ya existe un turno abierto, debe cerrarlo primero"
```

### HU-18 — Cierre y corte de caja

```gherkin
Escenario: Corte de caja sin diferencias
  Given que un turno tiene fondo inicial de $500 y ventas en efectivo por $1200
  When el cajero cuenta físicamente $1700 en caja y los registra como cierre
  Then el sistema marca el corte como "sin diferencia"
  And cierra el turno con estado "cerrado"

Escenario: Corte de caja con faltante
  Given que el sistema espera $1700 en efectivo al cierre del turno
  When el cajero registra un conteo físico de $1650
  Then el sistema calcula un faltante de $50
  And marca el corte con la alerta "faltante detectado"
  And requiere un comentario obligatorio antes de cerrar el turno

Escenario: Corte de caja con sobrante
  Given que el sistema espera $1700 en efectivo al cierre del turno
  When el cajero registra un conteo físico de $1730
  Then el sistema calcula un sobrante de $30
  And lo registra en el reporte de corte sin bloquear el cierre
```

### HU-19 — Reporte de corte de caja

```gherkin
Escenario: Generar reporte desglosado por método de pago
  Given que un turno fue cerrado con ventas en efectivo, tarjeta y pago mixto
  When el administrador solicita el reporte de ese corte
  Then el sistema muestra el total de ventas por cada método de pago
  And muestra el fondo inicial, el efectivo esperado, el contado y la diferencia
```

### HU-21 — Autenticación

```gherkin
Escenario: Inicio de sesión exitoso
  Given que un usuario tiene credenciales válidas
  When ingresa usuario y contraseña correctos
  Then el sistema lo autentica y redirige según su rol

Escenario: Credenciales inválidas
  Given que un usuario ingresa una contraseña incorrecta
  When intenta iniciar sesión
  Then el sistema rechaza el acceso
  And muestra un mensaje genérico de error sin indicar si el usuario existe
```

### HU-22 — Roles y permisos

```gherkin
Escenario: Cajero intenta realizar un ajuste de inventario
  Given que un usuario con rol "cajero" ha iniciado sesión
  When intenta acceder al módulo de ajustes de inventario
  Then el sistema le niega el acceso
  And muestra el mensaje "No tiene permisos para esta acción"
```

---

## 5. Reglas de Negocio

| ID | Regla |
|---|---|
| RN-01 | No se puede vender un producto con stock disponible igual a 0 |
| RN-02 | Toda venta finalizada debe estar asociada a un turno de caja abierto |
| RN-03 | El stock no puede ser negativo en ningún momento; toda operación que lo provoque debe ser rechazada |
| RN-04 | Solo un administrador puede autorizar descuentos, cancelaciones de ventas finalizadas y ajustes de inventario |
| RN-05 | Todo ajuste manual de inventario requiere un motivo obligatorio seleccionado de una lista predefinida o texto libre |
| RN-06 | Un turno de caja no puede cerrarse si no se ha realizado el conteo físico (arqueo) |
| RN-07 | Las devoluciones deben reintegrar stock únicamente si el producto se encuentra en condiciones de reventa (campo opcional a indicar por el usuario) |
| RN-08 | El sistema debe registrar usuario, fecha y hora en cada operación crítica (venta, ajuste, apertura/cierre de caja) para trazabilidad y auditoría |
| RN-09 | El precio de venta no puede ser menor o igual a $0 |
| RN-10 | No puede haber dos productos activos con el mismo SKU |

---

## 6. Restricciones Técnicas

### 6.1 Generales

- **RT-01:** El sistema debe operar correctamente sin conexión a internet para las funciones core de venta e inventario (modo offline-first), sincronizando cuando la conexión esté disponible. *(Sujeto a confirmación con el cliente; ver sección 8 de supuestos)*
- **RT-02:** El tiempo de respuesta para registrar una venta completa (búsqueda + cobro) no debe exceder 3 segundos en condiciones normales de operación.
- **RT-03:** El sistema debe soportar al menos un terminal de caja activo en la v1, con arquitectura preparada para escalar a múltiples terminales en la misma sucursal.
- **RT-04:** Toda transacción monetaria debe manejarse con precisión decimal (evitar errores de punto flotante); se recomienda usar tipos de datos decimales/enteros en centavos, no `float`.

### 6.2 Datos y persistencia

- **RT-05:** Los movimientos de inventario y las ventas son inmutables una vez finalizados; las correcciones se realizan mediante movimientos compensatorios (ajustes, devoluciones), nunca editando o borrando el registro original.
- **RT-06:** El sistema debe mantener un registro de auditoría (log) con usuario, acción, fecha/hora y valores antes/después para operaciones sensibles (ajustes de inventario, cancelaciones, cambios de precio).
- **RT-07:** Se debe contar con respaldo (backup) periódico de la base de datos; frecuencia mínima sugerida: diario.

### 6.3 Seguridad

- **RT-08:** Las contraseñas deben almacenarse con hash seguro (no en texto plano).
- **RT-09:** Las sesiones deben expirar tras un periodo de inactividad configurable.
- **RT-10:** Las acciones restringidas por rol deben validarse tanto en la interfaz como en la capa de lógica de negocio (no confiar solo en ocultar botones en el frontend).

### 6.4 Hardware e integraciones (a confirmar con cliente)

- **RT-11:** Compatibilidad esperada con impresora de tickets térmica (interfaz USB o red).
- **RT-12:** Compatibilidad esperada con lector de código de barras (entrada tipo teclado/HID).
- **RT-13:** Cajón de dinero (cash drawer) activado mediante la impresora o puerto dedicado — *pendiente de confirmación si se requiere en v1*.

### 6.5 No funcionales

- **RT-14:** Disponibilidad esperada del sistema durante horario de operación del negocio: 99% o superior.
- **RT-15:** La interfaz de ventas debe ser usable en pantallas táctiles de al menos 10 pulgadas, con elementos de tamaño adecuado para uso táctil.
- **RT-16:** El sistema debe ser usable por personal sin conocimientos técnicos avanzados, con curva de aprendizaje mínima (objetivo: cajero nuevo operativo en menos de 30 minutos de capacitación).

---

## 7. Métricas e Indicadores Esperados (Reportes)

| Reporte | Datos incluidos |
|---|---|
| Corte de caja | Fondo inicial, ventas por método de pago, efectivo esperado vs. contado, diferencia |
| Ventas por periodo | Total de ventas, número de tickets, ticket promedio, producto más vendido |
| Inventario actual | Stock por producto, productos bajo el mínimo, valor total del inventario (costo y venta) |
| Movimientos de inventario | Historial de entradas, salidas, ajustes y devoluciones por producto y rango de fechas |

---

## 8. Supuestos y Preguntas Abiertas

Estos puntos requieren confirmación con el cliente/stakeholder antes de pasar a diseño técnico detallado:

1. ¿Se requiere operación 100% offline o es aceptable depender de internet?
2. ¿El negocio maneja una sola caja/terminal o se prevé crecer a varias cajas simultáneas pronto?
3. ¿Se requiere emisión de comprobante fiscal (factura electrónica) en esta fase o es ticket simple?
4. ¿Existe ya un catálogo de productos en otro sistema (Excel, otro POS) que deba migrarse?
5. ¿El cajón de dinero físico es un requisito de hardware en v1?
6. ¿Se manejarán clientes registrados (historial de compra por cliente) o las ventas son siempre anónimas en esta versión?
7. ¿Qué moneda(s) maneja el sistema? Se asume moneda única en v1.

---

## 9. Próximos Pasos

1. Validar este documento con los stakeholders del negocio.
2. Resolver las preguntas abiertas de la sección 8.
3. Definir modelo de datos (entidades y relaciones) en un documento técnico separado.
4. Definir arquitectura técnica (stack, despliegue) en función de las restricciones de la sección 6.
5. Priorizar historias de usuario para un MVP (ej. HU-01, 04, 06, 07, 12, 17, 18 como núcleo mínimo).

---

*Fin del documento.*
