import { useState, useEffect, useRef } from 'react'
import { listarProductos } from '../../services/productos.api'
import { formatCurrency } from '../../utils/formatCurrency'

// Buscador de productos con debounce y soporte para lector de código de barras (TF2.3, HU-04, RT-12)
const ProductoSearchBar = ({ onSeleccionar, placeholder = 'Buscar producto por nombre o SKU...' }) => {
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [mostrarDropdown, setMostrarDropdown] = useState(false)
  const timeoutRef = useRef(null)
  const inputRef = useRef(null)

  // Búsqueda con debounce de 300ms
  useEffect(() => {
    if (!query.trim()) { setResultados([]); return }
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(async () => {
      try {
        setIsLoading(true)
        const data = await listarProductos({ search: query })
        setResultados(data)
        setMostrarDropdown(true)
      } catch {
        setResultados([])
      } finally {
        setIsLoading(false)
      }
    }, 300)
    return () => clearTimeout(timeoutRef.current)
  }, [query])

  const handleSeleccionar = (producto) => {
    if (producto.stock_actual <= 0) return
    onSeleccionar(producto)
    setQuery('')
    setResultados([])
    setMostrarDropdown(false)
    inputRef.current?.focus()
  }

  return (
    <div className="relative">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => resultados.length && setMostrarDropdown(true)}
          onBlur={() => setTimeout(() => setMostrarDropdown(false), 200)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
          autoComplete="off"
        />
        {isLoading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600" />
          </span>
        )}
      </div>

      {/* Dropdown de resultados */}
      {mostrarDropdown && resultados.length > 0 && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-72 overflow-y-auto">
          {resultados.map(p => (
            <button
              key={p.id_producto}
              onClick={() => handleSeleccionar(p)}
              disabled={p.stock_actual <= 0}
              className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed border-b last:border-0 text-left"
            >
              <div>
                <p className="font-medium text-gray-800">{p.nombre}</p>
                <p className="text-gray-400 text-xs">SKU: {p.sku}</p>
              </div>
              <div className="text-right ml-4 flex-shrink-0">
                <p className="font-semibold text-indigo-600">{formatCurrency(p.precio_venta)}</p>
                {p.stock_actual <= 0
                  ? <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Sin stock</span>
                  : <p className="text-xs text-gray-400">{p.stock_actual} disp.</p>
                }
              </div>
            </button>
          ))}
        </div>
      )}

      {mostrarDropdown && query && !isLoading && resultados.length === 0 && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg px-4 py-3 text-sm text-gray-400">
          No se encontraron productos
        </div>
      )}
    </div>
  )
}

export default ProductoSearchBar
