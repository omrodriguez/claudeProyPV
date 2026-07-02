import { useState, useCallback } from 'react'
import { listarProductos, crearProducto, actualizarProducto, desactivarProducto } from '../services/productos.api'

// Hook de gestión del catálogo de productos (TF4.2)
const useProductos = () => {
  const [productos, setProductos] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const buscarProductos = useCallback(async (filtros = {}) => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await listarProductos(filtros)
      setProductos(data)
      return data
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar productos')
      return []
    } finally {
      setIsLoading(false)
    }
  }, [])

  const crear = useCallback(async (payload) => {
    const nuevo = await crearProducto(payload)
    setProductos(prev => [nuevo, ...prev])
    return nuevo
  }, [])

  const actualizar = useCallback(async (id, payload) => {
    const actualizado = await actualizarProducto(id, payload)
    setProductos(prev => prev.map(p => p.id_producto === id ? actualizado : p))
    return actualizado
  }, [])

  const desactivar = useCallback(async (id) => {
    await desactivarProducto(id)
    setProductos(prev => prev.filter(p => p.id_producto !== id))
  }, [])

  return { productos, isLoading, error, buscarProductos, crear, actualizar, desactivar }
}

export default useProductos
