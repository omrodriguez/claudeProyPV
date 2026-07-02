# Manual de Usuario
## Sistema de Punto de Venta — Bisutería
### ITH Sistema y Computación

---

> **¿Para quién es este manual?**
> Para el personal de caja y administradores del negocio. No se necesitan conocimientos de computación. Si en algún paso tienes dudas, muestra el número del paso a tu encargado.

---

## Contenido

1. [Cómo entrar al sistema](#1-cómo-entrar-al-sistema)
2. [La pantalla principal](#2-la-pantalla-principal)
3. [Abrir el turno de caja](#3-abrir-el-turno-de-caja)
4. [Registrar una venta](#4-registrar-una-venta)
   - 4.1 [Buscar un producto](#41-buscar-un-producto)
   - 4.2 [Ajustar cantidades en el carrito](#42-ajustar-cantidades-en-el-carrito)
   - 4.3 [Cobrar la venta](#43-cobrar-la-venta)
   - 4.4 [El ticket de venta](#44-el-ticket-de-venta)
5. [Cancelar una venta antes de cobrar](#5-cancelar-una-venta-antes-de-cobrar)
6. [Cerrar el turno y hacer el corte de caja](#6-cerrar-el-turno-y-hacer-el-corte-de-caja)
7. [Consultar reportes de caja anteriores](#7-consultar-reportes-de-caja-anteriores)
8. [Cerrar sesión](#8-cerrar-sesión)
9. [Mensajes de error frecuentes](#9-mensajes-de-error-frecuentes)
10. [Preguntas frecuentes](#10-preguntas-frecuentes)

---

## 1. Cómo entrar al sistema

1. Abre el navegador de internet en la computadora o tablet.
2. Escribe la dirección del sistema en la barra de arriba y presiona **Enter**.
3. Verás una pantalla azul oscuro con el logo 💎 y el nombre **POS Bisutería**.
4. Escribe tu **correo electrónico** en el primer campo.
5. Escribe tu **contraseña** en el segundo campo.
6. Presiona el botón **Iniciar sesión**.

Si los datos son correctos, entrarás al sistema automáticamente.

> ⚠️ **Si aparece el mensaje "Credenciales incorrectas"**, revisa que el correo no tenga espacios al inicio o al final, y que la contraseña esté escrita correctamente. Las contraseñas distinguen entre mayúsculas y minúsculas. Si el problema continúa, pide a tu administrador que revise tu cuenta.

> 💡 **La sesión se mantiene activa** aunque cierres y vuelvas a abrir el navegador. No necesitas iniciar sesión cada vez, a menos que hayas cerrado sesión manualmente.

---

## 2. La pantalla principal

Después de entrar, verás dos áreas:

### La barra lateral izquierda (menú azul oscuro)

Siempre visible mientras usas el sistema. Muestra:

- **Tu nombre** y tu tipo de usuario (cajero o administrador).
- **● Turno activo** en verde — solo aparece si ya abriste la caja ese día.
- Los botones de navegación para moverse entre secciones:

| Ícono | Sección | ¿Quién lo ve? |
|---|---|---|
| 🛒 Punto de Venta | Registrar ventas | Todos |
| 💰 Corte de Caja | Abrir y cerrar turno | Todos |
| 📦 Productos | Ver y editar el catálogo | Solo administradores |
| 📋 Inventario | Entradas y ajustes de stock | Solo administradores |
| 📊 Reportes | Resumen de ventas | Solo administradores |
| 🚪 Cerrar sesión | Salir del sistema | Todos |

### El área central

Es donde aparece el contenido de la sección que hayas seleccionado.

---

## 3. Abrir el turno de caja

Antes de registrar cualquier venta, **debes abrir tu turno de caja**. Esto le dice al sistema cuánto efectivo tienes al inicio del día para que pueda calcular el cambio y hacer el corte al final.

1. En la barra lateral, presiona **💰 Corte de Caja**.
2. Verás una pantalla con el ícono 💰 y el texto **"Abrir turno de caja"**.
3. En el campo **Fondo inicial**, escribe la cantidad de efectivo con la que inicias el turno.
   - Ejemplo: si empiezas con $500 en la caja, escribe `500`.
   - Si no tienes efectivo inicial, escribe `0`.
4. Presiona el botón **Abrir turno**.
5. El sistema confirmará con un mensaje verde: **"Turno abierto correctamente"**.
6. En la barra lateral aparecerá **● Turno activo** en color verde.

✅ Ya puedes empezar a registrar ventas.

> ⚠️ Si aparece el mensaje **"Ya existe un turno abierto, debe cerrarlo primero"**, alguien ya abrió la caja desde esta cuenta. No es necesario abrirla de nuevo.

---

## 4. Registrar una venta

### 4.1 Buscar un producto

1. En la barra lateral, presiona **🛒 Punto de Venta**.
2. Verás la pantalla dividida en dos partes:
   - **Izquierda:** el buscador de productos.
   - **Derecha:** el carrito (donde se van acumulando los artículos).

3. Haz clic en el campo de búsqueda que dice *"Buscar producto por nombre o SKU..."*

4. Escribe el nombre del producto o su código. Por ejemplo: `arete` o `COL-001`.
   - El sistema mostrará los resultados automáticamente mientras escribes. No necesitas presionar Enter.

5. En la lista que aparece debajo del buscador, verás los productos que coinciden. Cada resultado muestra:
   - El **nombre** del producto.
   - El **código SKU** (el identificador único).
   - El **precio de venta**.
   - Las **unidades disponibles** en inventario.

6. Presiona el producto que quieres agregar. Se añadirá automáticamente al carrito de la derecha.

> 💡 **Si tienes un lector de código de barras**, coloca el cursor en el buscador y apunta el lector al código del producto. Se agregará solo al carrito.

> ⚠️ Si un producto aparece con la etiqueta **"Sin stock"** en rojo, no tiene unidades disponibles y no puede agregarse. Avisa a tu administrador para que registre una entrada de mercancía.

---

### 4.2 Ajustar cantidades en el carrito

Cada producto agregado aparece en el carrito (panel derecho) con:
- El **nombre** y el precio por unidad.
- Botones **−** y **+** para cambiar la cantidad.
- El **subtotal** de esa línea (precio × cantidad).
- Una **✕** para eliminar el producto del carrito.

**Para cambiar la cantidad:**
- Presiona **+** para aumentar una unidad.
- Presiona **−** para reducir una unidad. Si llegas a cero, el producto se elimina solo del carrito.

> ⚠️ El botón **+** se desactiva automáticamente si ya llegaste al límite de unidades disponibles en inventario.

Al pie del carrito verás:
- **Subtotal** — la suma de todos los artículos.
- **Total** — lo que el cliente debe pagar (si hay descuento, también aparece aquí restado).

---

### 4.3 Cobrar la venta

Cuando el carrito tiene todos los artículos que el cliente quiere comprar:

1. Presiona el botón **Cobrar** (parte inferior del carrito, en azul).
2. Se abrirá una ventana de pago con el **total a cobrar** visible en grande y en azul.

#### Elegir el método de pago

Verás tres botones para seleccionar cómo paga el cliente:

| Botón | Úsalo cuando... |
|---|---|
| 💵 **Efectivo** | El cliente paga con billetes y monedas |
| 💳 **Tarjeta** | El cliente paga con tarjeta de débito o crédito |
| 🔀 **Mixto** | El cliente paga una parte en efectivo y otra con tarjeta |

---

**Si el cliente paga en efectivo:**

1. Presiona **💵 Efectivo**.
2. Escribe en el campo **"Monto recibido"** la cantidad que te entregó el cliente.
   - Ejemplo: si el total es $170 y el cliente te da $200, escribe `200`.
3. El sistema calculará y mostrará el **cambio a entregar** automáticamente en verde.
4. Revisa que el cambio sea correcto y presiona **Confirmar pago**.

---

**Si el cliente paga con tarjeta:**

1. Presiona **💳 Tarjeta**.
2. Escribe en el campo **"Monto en tarjeta"** el total exacto a cobrar.
3. Cobra con la terminal bancaria (fuera del sistema).
4. Presiona **Confirmar pago**.

> 💡 En pago con tarjeta no hay cambio porque no se maneja efectivo.

---

**Si el cliente paga una parte en efectivo y otra con tarjeta (Mixto):**

1. Presiona **🔀 Mixto**.
2. Escribe en **"Monto en efectivo"** lo que el cliente paga en efectivo.
3. Escribe en **"Monto con tarjeta"** lo que paga con tarjeta.
4. Cobra la parte de tarjeta en la terminal bancaria.
5. El sistema calculará el cambio del efectivo si aplica.
6. Presiona **Confirmar pago**.

---

**Si hay un descuento autorizado:**

1. Presiona el texto pequeño que dice **"Aplicar descuento (opcional)"** para expandir esa sección.
2. Escribe el monto del descuento en el campo correspondiente.
3. Escribe el **ID del administrador** que autorizó el descuento. Sin ese número, el sistema no permite aplicarlo.
4. El total se actualizará automáticamente con el descuento aplicado.

> ⚠️ El botón **Confirmar pago** permanecerá deshabilitado (en gris) si el monto pagado es menor al total. Asegúrate de ingresar una cantidad suficiente antes de intentar confirmar.

---

### 4.4 El ticket de venta

Después de confirmar el pago, el sistema mostrará el **ticket de la venta** con:

- Número de folio.
- Fecha y hora.
- Lista de productos comprados con sus cantidades y precios.
- Subtotal, descuento (si hubo) y total.
- Método de pago y cambio entregado.

**Para imprimir el ticket:**
1. Presiona el botón **🖨️ Imprimir**.
2. Se abrirá la ventana de impresión de tu computadora o tablet.
3. Selecciona la impresora de tickets y confirma.

**Para registrar una nueva venta:**
- Presiona **Nueva venta**. El carrito se vaciará y quedará listo para el siguiente cliente.

---

## 5. Cancelar una venta antes de cobrar

Si el cliente decide no comprar o te equivocaste al armar el carrito:

1. Con el carrito visible en el panel derecho, presiona el botón **Cancelar**.
2. Aparecerá una ventana de confirmación con el mensaje: *"¿Estás seguro de que deseas cancelar la venta? Se perderán los productos del carrito."*
3. Presiona **Sí, cancelar** para vaciar el carrito y empezar de cero.
4. Presiona **No, continuar** si te arrepentiste y quieres seguir con la venta.

> 💡 Cancelar desde esta pantalla no afecta el inventario porque la venta aún no se había confirmado. Los artículos siguen disponibles para venderse.

---

## 6. Cerrar el turno y hacer el corte de caja

Al final de tu turno o del día, debes cerrar la caja. Este proceso se llama **corte de caja** y sirve para verificar que el dinero en la caja coincide con las ventas registradas.

1. En la barra lateral, presiona **💰 Corte de Caja**.
2. Ahora la pantalla mostrará un resumen de tu turno con cuatro cuadros:

   | Cuadro | Qué significa |
   |---|---|
   | **Fondo inicial** | El efectivo con el que abriste el turno |
   | **Ventas efectivo** | Total recibido en efectivo durante el turno |
   | **Ventas tarjeta** | Total cobrado con tarjeta durante el turno |
   | **Total esperado** | Lo que debería haber en la caja: fondo inicial + ventas en efectivo |

3. Cuenta físicamente todo el efectivo que tienes en la caja en ese momento.
4. Escribe esa cantidad en el campo **"Efectivo contado físicamente"**.
5. El sistema comparará inmediatamente lo que contaste contra lo que esperaba y te mostrará el resultado:

   - ✅ **"Sin diferencia"** en verde — la caja cuadra perfectamente.
   - 🔺 **"Sobrante: $XX"** en verde — tienes más efectivo del esperado.
   - 🔻 **"Faltante: $XX"** en rojo — tienes menos efectivo del esperado.

6. **Si hay faltante**, aparecerá obligatoriamente un campo de texto: **"Comentario sobre el faltante"**. Escribe una breve explicación (por ejemplo: *"Se dio cambio incorrecto en la venta #12"*). Sin este comentario no podrás cerrar el turno.

7. Presiona el botón **Cerrar turno**.
8. El sistema confirmará con un mensaje verde: **"Turno cerrado correctamente"**.

> 💡 El cierre queda guardado con la fecha, hora, los totales y cualquier diferencia detectada. Tu administrador puede consultarlo en cualquier momento.

---

## 7. Consultar reportes de caja anteriores

> 📌 Esta función es solo para **administradores**.

### Ver el historial de turnos

1. Presiona **💰 Corte de Caja** en la barra lateral.
2. Debajo del formulario de caja, verás una tabla con todos los turnos anteriores.
3. Cada fila muestra: número de turno, fecha de apertura, fecha de cierre, fondo inicial y si hubo diferencia.
4. Para ver el detalle de un turno cerrado, presiona el enlace **"Ver reporte"** en la columna de acciones de esa fila.

### ¿Qué muestra el reporte de un turno?

El reporte despliega:
- Fecha y hora de apertura y cierre.
- Fondo inicial del turno.
- Desglose de ventas por método de pago:
  - Ventas cobradas en efectivo.
  - Ventas cobradas con tarjeta.
  - Ventas cobradas de forma mixta.
- Efectivo esperado en caja al cierre.
- Efectivo contado físicamente.
- Diferencia (sobrante o faltante) y el comentario explicativo si hubo faltante.

Para imprimir el reporte, presiona **🖨️ Imprimir reporte** dentro de la ventana del reporte.

### Ver el reporte de ventas por periodo

1. Presiona **📊 Reportes** en la barra lateral.
2. En la pestaña **📊 Ventas**, selecciona la fecha de inicio en el campo **"Desde"** y la fecha de fin en **"Hasta"**.
3. Presiona **Generar reporte**.
4. Verás cuatro tarjetas de resumen:

   | Tarjeta | Qué muestra |
   |---|---|
   | **Total vendido** | La suma de todas las ventas del periodo |
   | **Núm. tickets** | Cuántas ventas se registraron |
   | **Ticket promedio** | Cuánto gasta en promedio cada cliente |
   | **Más vendido** | El producto con más unidades vendidas |

---

## 8. Cerrar sesión

Cuando termines de trabajar, es importante cerrar tu sesión para que nadie más pueda usar el sistema con tu cuenta.

1. En la parte inferior de la barra lateral, presiona **🚪 Cerrar sesión**.
2. El sistema te llevará de vuelta a la pantalla de inicio de sesión.

> ⚠️ Si compartes la computadora con otro cajero, siempre cierra sesión antes de que la otra persona ingrese sus datos.

---

## 9. Mensajes de error frecuentes

| Mensaje que aparece | Qué significa | Qué hacer |
|---|---|---|
| *"Credenciales incorrectas"* | El correo o la contraseña no son válidos | Verifica que no haya espacios; si persiste, pide ayuda al administrador |
| *"Tu sesión ha expirado. Inicia sesión nuevamente."* | La sesión se cerró automáticamente por inactividad | Vuelve a iniciar sesión con tu correo y contraseña |
| *"No hay turno de caja abierto"* | Intentaste vender sin abrir el turno primero | Ve a 💰 Corte de Caja y abre el turno |
| *"Ya existe un turno abierto, debe cerrarlo primero"* | Ya hay un turno activo para este usuario | No abras otro; ese turno ya está listo para usar |
| *"Stock insuficiente para '[producto]': 0 unidades disponibles"* | El artículo que buscas no tiene existencia | Avisa al administrador para que registre una entrada de mercancía |
| *"El monto pagado es menor al total de la venta"* | El efectivo o el monto ingresado no alcanza para cubrir el total | Verifica cuánto dinero te dio el cliente y corrige el monto ingresado |
| *"Se requiere el ID del administrador que autorizó el descuento"* | Pusiste un descuento sin poner quién lo autorizó | Pide a tu administrador su ID o elimina el descuento si no está autorizado |
| *"No tiene permisos para esta acción"* | Intentaste entrar a una sección que solo pueden usar los administradores | Solo el administrador puede realizar esa acción |

---

## 10. Preguntas frecuentes

**¿Qué pasa si apago la computadora sin cerrar sesión?**
La sesión queda activa. La próxima vez que entres desde la misma computadora, el sistema recordará que ya iniciaste sesión. Se recomienda cerrar sesión siempre antes de apagar.

**¿Qué pasa si se va la luz o la internet mientras registro una venta?**
Si la venta aún no se había confirmado (no habías presionado "Confirmar pago"), no se guardó nada. Cuando vuelva la conexión, el carrito estará vacío y tendrás que volver a agregar los productos. Si el pago ya se había confirmado, la venta quedó guardada y no se duplicará.

**¿Puedo vender el mismo producto varias veces en la misma venta?**
No es necesario buscarlo varias veces. Basta con usar el botón **+** en el carrito para aumentar la cantidad.

**¿Puedo quitar un producto del carrito después de agregarlo?**
Sí. Presiona la **✕** a la derecha del producto en el carrito para eliminarlo, o usa el botón **−** hasta que la cantidad llegue a cero.

**¿Qué diferencia hay entre "Cancelar" en el carrito y cerrar la ventana?**
"Cancelar" vacía el carrito intencionalmente y te pide confirmación. Cerrar la ventana del navegador accidentalmente también vacía el carrito, pero sin confirmación y sin guardar nada.

**¿Cómo sé si un producto tiene poco inventario?**
En la pantalla de búsqueda verás las unidades disponibles junto al precio. Si llega a cero, el producto aparece como "Sin stock" y no se puede agregar al carrito. El administrador recibirá una alerta automática cuando el stock baje del mínimo.

**¿Puedo hacer una devolución desde el punto de venta?**
Las devoluciones solo las puede hacer el administrador. En la pantalla de 🛒 Punto de Venta, el botón **Devoluciones** aparece únicamente para administradores.

**¿El sistema guarda el historial de mis ventas?**
Sí. Cada venta queda registrada con el folio, la fecha, los productos, el método de pago y el cajero que la registró. El administrador puede consultarlas en cualquier momento.

**¿Qué hago si me equivoqué de monto al cobrar y ya confirmé el pago?**
Avisa inmediatamente a tu administrador. Él puede procesar una devolución o hacer un ajuste desde su cuenta.

---

*Manual de Usuario v1.0 — ITH Sistema y Computación*
*Para soporte técnico, contacta a tu administrador del sistema.*
