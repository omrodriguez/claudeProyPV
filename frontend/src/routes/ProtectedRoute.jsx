import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Protege rutas por autenticación y rol (TF0.7, HU-22, RT-10)
const ProtectedRoute = ({ children, rolesPermitidos }) => {
  const { usuario, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  )

  // Sin sesión: redirigir al login guardando la ruta original
  if (!usuario) return <Navigate to="/login" state={{ from: location }} replace />

  // Con sesión pero sin el rol requerido: redirigir al dashboard
  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/dashboard" state={{ sinPermiso: true }} replace />
  }

  return children
}

export default ProtectedRoute
