import { createContext, useContext, useState, useEffect } from 'react'
import { loginUsuario } from '../services/usuarios.api'

const AuthContext = createContext(null)

// Proveedor de autenticación: gestiona sesión y rol (HU-21, HU-22)
export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restaurar sesión desde localStorage al recargar la página
  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUsuario = localStorage.getItem('usuario')
    if (savedToken && savedUsuario) {
      setToken(savedToken)
      setUsuario(JSON.parse(savedUsuario))
    }
    setIsLoading(false)
  }, [])

  // Llama al backend, guarda el token y los datos del usuario
  const login = async (email, password) => {
    const result = await loginUsuario(email, password)
    setToken(result.token)
    setUsuario(result.usuario)
    localStorage.setItem('token', result.token)
    localStorage.setItem('usuario', JSON.stringify(result.usuario))
    return result.usuario
  }

  // Limpia la sesión completamente
  const logout = () => {
    setToken(null)
    setUsuario(null)
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  }

  const esAdmin = usuario?.rol === 'administrador'

  return (
    <AuthContext.Provider value={{ usuario, token, isLoading, login, logout, esAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
