import apiClient from './apiClient'

export const crearVenta = async (payload) => {
  const { data } = await apiClient.post('/ventas', payload)
  return data.data
}

export const cancelarVenta = async (id) => {
  const { data } = await apiClient.patch(`/ventas/${id}/cancelar`)
  return data.data
}

export const procesarDevolucion = async (id, items) => {
  const { data } = await apiClient.post(`/ventas/${id}/devolucion`, { items })
  return data.data
}

export const obtenerTicket = async (id) => {
  const { data } = await apiClient.get(`/ventas/${id}/ticket`)
  return data.data
}

export const listarVentas = async (filtros = {}) => {
  const { data } = await apiClient.get('/ventas', { params: filtros })
  return data.data
}

export const buscarVentaPorFolio = async (id) => {
  const { data } = await apiClient.get(`/ventas/${id}/ticket`)
  return data.data
}
