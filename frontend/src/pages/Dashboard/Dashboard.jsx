import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCaja } from '../../context/CajaContext'

// Página de inicio con accesos directos por rol (TF1.4, HU-21, HU-22)
const Dashboard = () => {
  const { usuario, esAdmin } = useAuth()
  const { turnoActivo } = useCaja()
  const location = useLocation()
  const navigate = useNavigate()

  // Mostrar mensaje si fue redirigido por falta de permisos (TF0.7)
  const sinPermiso = location.state?.sinPermiso

  const tarjetas = [
    { to: '/ventas', icon: '🛒', titulo: 'Punto de Venta', desc: 'Registrar ventas y cobros', roles: ['cajero', 'administrador'], color: 'indigo' },
    { to: '/corte-caja', icon: '💰', titulo: 'Corte de Caja', desc: turnoActivo ? '● Turno activo' : 'Sin turno activo', roles: ['cajero', 'administrador'], color: turnoActivo ? 'green' : 'gray' },
    { to: '/productos', icon: '📦', titulo: 'Productos', desc: 'Catálogo y precios', roles: ['administrador'], color: 'purple' },
    { to: '/inventario', icon: '📋', titulo: 'Inventario', desc: 'Entradas y ajustes de stock', roles: ['administrador'], color: 'orange' },
    { to: '/reportes', icon: '📊', titulo: 'Reportes', desc: 'Ventas e inventario', roles: ['administrador'], color: 'teal' },
  ]

  const colores = {
    indigo: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
    green: 'bg-green-50 border-green-200 hover:bg-green-100',
    gray: 'bg-gray-50 border-gray-200 hover:bg-gray-100',
    purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
    orange: 'bg-orange-50 border-orange-200 hover:bg-orange-100',
    teal: 'bg-teal-50 border-teal-200 hover:bg-teal-100',
  }

  const visibles = tarjetas.filter(t => t.roles.includes(usuario?.rol))

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {sinPermiso && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          No tiene permisos para esta acción
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Bienvenido, {usuario?.nombreCompleto} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1 capitalize">Rol: {usuario?.rol}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibles.map(t => (
          <button
            key={t.to}
            onClick={() => navigate(t.to)}
            className={`flex items-start gap-4 p-5 rounded-xl border-2 text-left transition-colors ${colores[t.color]}`}
          >
            <span className="text-3xl">{t.icon}</span>
            <div>
              <p className="font-semibold text-gray-800">{t.titulo}</p>
              <p className={`text-xs mt-0.5 ${t.color === 'green' ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
                {t.desc}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Dashboard
