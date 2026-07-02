import { useState } from 'react'
import { obtenerReporteVentas, obtenerReporteInventario } from '../../services/reportes.api'
import Button from '../../components/common/Button/Button'
import Table from '../../components/common/Table/Table'
import { formatCurrency } from '../../utils/formatCurrency'
import Toast from '../../components/common/Toast/Toast'
import { useToast } from '../../components/common/Toast/Toast'

// Página de reportes para administrador (TF6.2, spec §7)
const Reportes = () => {
  const [tab, setTab] = useState('ventas')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [reporteVentas, setReporteVentas] = useState(null)
  const [reporteInventario, setReporteInventario] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  const handleGenerarVentas = async () => {
    try {
      setIsLoading(true)
      const data = await obtenerReporteVentas(desde || undefined, hasta || undefined)
      setReporteVentas(data)
    } catch { showToast('Error al generar el reporte de ventas', 'error') }
    finally { setIsLoading(false) }
  }

  const handleCargarInventario = async () => {
    try {
      setIsLoading(true)
      const data = await obtenerReporteInventario()
      setReporteInventario(data)
    } catch { showToast('Error al cargar el reporte de inventario', 'error') }
    finally { setIsLoading(false) }
  }

  const columnasInventario = [
    { key: 'sku', label: 'SKU' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'categoria', label: 'Categoría', render: r => r.categoria || '—' },
    { key: 'stock_actual', label: 'Stock', render: r =>
      <span className={r.stock_actual <= r.stock_minimo ? 'text-red-600 font-bold' : ''}>{r.stock_actual}</span>
    },
    { key: 'valor_costo', label: 'Valor (costo)', render: r => formatCurrency(r.stock_actual * r.costo) },
    { key: 'valor_venta', label: 'Valor (venta)', render: r => formatCurrency(r.stock_actual * r.precio_venta) },
  ]

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>

      {/* Pestañas */}
      <div className="flex border-b border-gray-200">
        {[['ventas', '📊 Ventas'], ['inventario', '📦 Inventario']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${tab === key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Pestaña Ventas */}
      {tab === 'ventas' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Desde</label>
                <input type="date" value={desde} onChange={e => setDesde(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Hasta</label>
                <input type="date" value={hasta} onChange={e => setHasta(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <Button onClick={handleGenerarVentas} isLoading={isLoading}>Generar reporte</Button>
            </div>
          </div>

          {reporteVentas && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total vendido', value: formatCurrency(reporteVentas.totalVentas), color: 'indigo' },
                  { label: 'Núm. tickets', value: reporteVentas.numeroTickets, color: 'green' },
                  { label: 'Ticket promedio', value: formatCurrency(reporteVentas.ticketPromedio), color: 'blue' },
                  { label: 'Más vendido', value: reporteVentas.productoMasVendido?.nombre || '—', color: 'purple', sub: reporteVentas.productoMasVendido ? `${reporteVentas.productoMasVendido.cantidadTotal} uds.` : '' },
                ].map(({ label, value, color, sub }) => (
                  <div key={label} className={`bg-${color}-50 border border-${color}-200 rounded-xl p-4`}>
                    <p className="text-xs text-gray-500 mb-1">{label}</p>
                    <p className={`text-xl font-bold text-${color}-700 truncate`}>{value}</p>
                    {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!reporteVentas && !isLoading && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-2">📊</p>
              <p>Selecciona un rango de fechas y presiona "Generar reporte"</p>
            </div>
          )}
        </div>
      )}

      {/* Pestaña Inventario */}
      {tab === 'inventario' && (
        <div className="space-y-4">
          <Button onClick={handleCargarInventario} isLoading={isLoading} variant="secondary">
            Actualizar reporte
          </Button>

          {reporteInventario ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Valor a costo</p>
                  <p className="text-2xl font-bold text-blue-700">{formatCurrency(reporteInventario.valorInventario?.totalCosto)}</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Valor a precio de venta</p>
                  <p className="text-2xl font-bold text-green-700">{formatCurrency(reporteInventario.valorInventario?.totalVenta)}</p>
                </div>
              </div>

              {reporteInventario.productosStockBajo?.length > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <p className="font-semibold text-orange-800 mb-2">⚠️ Productos con stock bajo ({reporteInventario.productosStockBajo.length})</p>
                  <div className="space-y-1">
                    {reporteInventario.productosStockBajo.map(p => (
                      <div key={p.id_producto} className="flex justify-between text-sm">
                        <span>{p.nombre}</span>
                        <span className="text-red-600 font-medium">{p.stock_actual} / mín. {p.stock_minimo}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-xl shadow-sm p-4">
                <Table columns={columnasInventario} data={reporteInventario.productos || []} isLoading={isLoading} />
              </div>
            </>
          ) : !isLoading && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-2">📦</p>
              <p>Presiona "Actualizar reporte" para cargar los datos</p>
            </div>
          )}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}

export default Reportes
