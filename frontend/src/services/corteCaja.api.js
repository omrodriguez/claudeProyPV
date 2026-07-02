import apiClient from './apiClient'

export const abrirTurno = async (fondoInicial) => {
  const { data } = await apiClient.post('/corte-caja/abrir', { fondoInicial })
  return data.data
}

export const cerrarTurno = async (id, payload) => {
  const { data } = await apiClient.post(`/corte-caja/${id}/cerrar`, payload)
  return data.data
}

export const obtenerReporte = async (id) => {
  const { data } = await apiClient.get(`/corte-caja/${id}/reporte`)
  return data.data
}

export const listarTurnos = async (filtros = {}) => {
  const { data } = await apiClient.get('/corte-caja', { params: filtros })
  return data.data
}
