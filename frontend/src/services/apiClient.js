import axios from 'axios'

// Cliente HTTP base con la URL del backend tomada del .env (TF0.4)
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor de peticiones: adjunta el JWT de localStorage en cada request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Interceptor de respuestas: redirige a /login si la sesión expira (TF7.1, RT-09)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login?expired=1'
    }
    return Promise.reject(error)
  }
)

export default apiClient
