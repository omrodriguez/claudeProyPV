import apiClient from './apiClient'

export const obtenerReporteVentas = async (desde, hasta) => {
  const { data } = await apiClient.get('/reportes/ventas', { params: { desde, hasta } })
  return data.data
}

export const obtenerReporteInventario = async () => {
  const { data } = await apiClient.get('/reportes/inventario')
  return data.data
}
