import apiClient from './apiClient'

export const registrarEntrada = async (payload) => {
  const { data } = await apiClient.post('/inventario/entradas', payload)
  return data.data
}

export const registrarAjuste = async (payload) => {
  const { data } = await apiClient.post('/inventario/ajustes', payload)
  return data.data
}

export const obtenerAlertas = async () => {
  const { data } = await apiClient.get('/inventario/alertas')
  return data.data
}

export const obtenerMovimientos = async (idProducto) => {
  const { data } = await apiClient.get(`/inventario/productos/${idProducto}/movimientos`)
  return data.data
}
