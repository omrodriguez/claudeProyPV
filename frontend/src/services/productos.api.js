import apiClient from './apiClient'

export const listarProductos = async ({ search = '', categoria = '' } = {}) => {
  const params = {}
  if (search) params.search = search
  if (categoria) params.categoria = categoria
  const { data } = await apiClient.get('/productos', { params })
  return data.data
}

export const obtenerProducto = async (id) => {
  const { data } = await apiClient.get(`/productos/${id}`)
  return data.data
}

export const crearProducto = async (payload) => {
  const { data } = await apiClient.post('/productos', payload)
  return data.data
}

export const actualizarProducto = async (id, payload) => {
  const { data } = await apiClient.put(`/productos/${id}`, payload)
  return data.data
}

export const desactivarProducto = async (id) => {
  const { data } = await apiClient.patch(`/productos/${id}/desactivar`)
  return data.data
}

export const listarCategorias = async () => {
  const { data } = await apiClient.get('/productos/categorias')
  return data.data
}
