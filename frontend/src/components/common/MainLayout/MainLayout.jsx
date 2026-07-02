import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useCaja } from '../../../context/CajaContext'

// Layout principal con barra lateral adaptada al rol del usuario (TF0.10, HU-22)
const MainLayout = ({ children }) => {
  const { usuario, logout, esAdmin } = useAuth()
  const { turnoActivo } = useCaja()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  // Ítems de navegación según rol (RT-10: control visual de acceso)
  const navItems = [
    { to: '/ventas', label: 'Punto de Venta', icon: '🛒', roles: ['cajero', 'administrador'] },
    { to: '/corte-caja', label: 'Corte de Caja', icon: '💰', roles: ['cajero', 'administrador'] },
    { to: '/productos', label: 'Productos', icon: '📦', roles: ['administrador'] },
    { to: '/inventario', label: 'Inventario', icon: '📋', roles: ['administrador'] },
    { to: '/reportes', label: 'Reportes', icon: '📊', roles: ['administrador'] },
  ]

  const visibleItems = navItems.filter(item => item.roles.includes(usuario?.rol))

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Barra lateral */}
      <aside className="w-64 bg-indigo-900 text-white flex flex-col no-print">
        {/* Encabezado */}
        <div className="p-5 border-b border-indigo-800">
          <h1 className="text-lg font-bold">POS Bisutería</h1>
          <p className="text-indigo-300 text-xs mt-1">ITH Sistema y Computación</p>
        </div>

        {/* Información del usuario */}
        <div className="p-4 border-b border-indigo-800">
          <p className="text-sm font-medium truncate">{usuario?.nombreCompleto}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${esAdmin ? 'bg-yellow-500 text-yellow-900' : 'bg-indigo-600 text-white'}`}>
            {usuario?.rol}
          </span>
          {turnoActivo && (
            <p className="text-xs text-green-300 mt-1">● Turno activo</p>
          )}
        </div>

        {/* Navegación */}
        <nav className="flex-1 p-3 space-y-1">
          {visibleItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors min-h-[44px] ${
                  isActive ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Botón de cerrar sesión */}
        <div className="p-3 border-t border-indigo-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-indigo-200 hover:bg-indigo-800 hover:text-white transition-colors min-h-[44px]"
          >
            <span>🚪</span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

export default MainLayout
