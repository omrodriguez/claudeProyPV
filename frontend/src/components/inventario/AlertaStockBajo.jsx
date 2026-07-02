import { useState } from 'react'

// Banner colapsable de alertas de stock bajo (TF5.4, HU-15)
const AlertaStockBajo = ({ productos }) => {
  const [expandido, setExpandido] = useState(false)
  if (!productos || productos.length === 0) return null

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
      <button onClick={() => setExpandido(!expandido)} className="w-full flex items-center justify-between text-left">
        <div className="flex items-center gap-2">
          <span className="text-orange-500 text-xl">⚠️</span>
          <span className="font-semibold text-orange-800">
            {productos.length} producto{productos.length !== 1 ? 's' : ''} con stock bajo
          </span>
        </div>
        <span className="text-orange-500">{expandido ? '▲' : '▼'}</span>
      </button>
      {expandido && (
        <div className="mt-3 space-y-2">
          {productos.map(p => (
            <div key={p.id_producto} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-orange-100">
              <div>
                <p className="text-sm font-medium text-gray-800">{p.nombre}</p>
                <p className="text-xs text-gray-400">SKU: {p.sku}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-red-600">{p.stock_actual} uds.</p>
                <p className="text-xs text-gray-400">Mín: {p.stock_minimo}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AlertaStockBajo
