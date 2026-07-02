import apiClient from './apiClient'

// Autentica al usuario y devuelve { token, usuario } (HU-21)
export const loginUsuario = async (email, password) => {
  const { data } = await apiClient.post('/usuarios/login', { email, password })
  return data.data
}

export const obtenerPerfil = async () => {
  const { data } = await apiClient.get('/usuarios/me')
  return data.data
}
