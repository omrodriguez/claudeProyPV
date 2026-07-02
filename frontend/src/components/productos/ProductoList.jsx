import { useEffect, useState } from 'react'
import Table from '../common/Table/Table'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'
import { useAuth } from '../../context/AuthContext'

// Lista de productos con filtros y acciones (TF4.3, HU-03 a HU-05)
const ProductoList = ({ productos, categorias, isLoading, onEditar, onDesactivar, onBuscar }) => {
  const { esAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [categoria, setCategoria] = useState('')

  useEffect(() => {
    onBuscar({ search, categoria })
  }, [search, categoria])

  const columnas = [
    { key: 'sku', label: 'SKU' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'categoria', label: 'Categoría', render: r => r.categoria || '—' },
    { key: 'precio_venta', label: 'Precio', render: r => formatCurrency(r.precio_venta) },
    { key: 'stock_actual', label: 'Stock', render: r =>
      <span className={`font-semibold ${r.stock_actual <= r.stock_minimo ? 'text-red-600' : 'text-gray-800'}`}>
        {r.stock_actual}
        {r.stock_actual <= r.stock_minimo && <span className="ml-1 text-xs bg-red-100 text-red-600 px-1 rounded">Bajo</span>}
      </span>
    },
    ...(esAdmin ? [{
      key: 'acciones', label: 'Acciones',
      render: (r) => (
        <div className="flex gap-2">
          <button onClick={() => onEditar(r)} className="text-indigo-600 hover:underline text-sm">Editar</button>
          <button onClick={() => onDesactivar(r)} className="text-red-500 hover:underline text-sm">Desactivar</button>
        </div>
      )
    }] : []),
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nombre o SKU..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <select value={categoria} onChange={e => setCategoria(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">Todas las categorías</option>
          {categorias.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <Table columns={columnas} data={productos} isLoading={isLoading} emptyMessage="No se encontraron productos" />
    </div>
  )
}

export default ProductoList
