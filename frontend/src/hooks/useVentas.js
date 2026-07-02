import { useState, useCallback } from 'react'

// Gestiona el estado del carrito de venta en curso (TF2.2)
const roundMoney = (v) => Math.round(Number(v) * 100) / 100

const useVentas = () => {
  const [items, setItems] = useState([])
  const [descuento, setDescuento] = useState(0)

  const subtotal = roundMoney(items.reduce((acc, i) => acc + i.precioUnitario * i.cantidad, 0))
  const total = roundMoney(subtotal - descuento)

  // Agrega un producto o incrementa su cantidad si ya existe
  const agregarItem = useCallback((producto, cantidad = 1) => {
    setItems(prev => {
      const existe = prev.find(i => i.idProducto === producto.id_producto)
      if (existe) {
        return prev.map(i =>
          i.idProducto === producto.id_producto
            ? { ...i, cantidad: i.cantidad + cantidad }
            : i
        )
      }
      return [...prev, {
        idProducto: producto.id_producto,
        nombre: producto.nombre,
        sku: producto.sku,
        precioUnitario: Number(producto.precio_venta),
        stockDisponible: producto.stock_actual,
        cantidad,
      }]
    })
  }, [])

  const quitarItem = useCallback((idProducto) => {
    setItems(prev => prev.filter(i => i.idProducto !== idProducto))
  }, [])

  const cambiarCantidad = useCallback((idProducto, cantidad) => {
    if (cantidad <= 0) {
      setItems(prev => prev.filter(i => i.idProducto !== idProducto))
    } else {
      setItems(prev => prev.map(i =>
        i.idProducto === idProducto ? { ...i, cantidad } : i
      ))
    }
  }, [])

  const limpiarCarrito = useCallback(() => {
    setItems([])
    setDescuento(0)
  }, [])

  return { items, subtotal, total, descuento, setDescuento, agregarItem, quitarItem, cambiarCantidad, limpiarCarrito }
}

export default useVentas
