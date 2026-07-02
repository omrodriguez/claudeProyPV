import { useState } from 'react'
import { listarVentas, procesarDevolucion } from '../../services/ventas.api'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'

// Formulario de devolución de venta (TF2.8, HU-10, RN-04) — solo administradores
const DevolucionForm = ({ onExito }) => {
  const [folio, setFolio] = useState('')
  const [venta, setVenta] = useState(null)
  const [cantidades, setCantidades] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleBuscar = async () => {
    if (!folio) return
    try {
      setIsLoading(true)
      setError('')
      const data = await import('../../services/ventas.api').then(m => m.obtenerTicket(folio))
      if (data.estado !== 'finalizada') { setError('Solo se pueden devolver ventas finalizadas'); return }
      setVenta(data)
      const init = {}
      data.lineas?.forEach(l => { init[l.idProducto || l.id_producto] = 0 })
      setCantidades(init)
    } catch {
      setError('No se encontró la venta con ese folio')
      setVenta(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDevolucion = async () => {
    const items = Object.entries(cantidades)
      .filter(([, c]) => c > 0)
      .map(([id, cantidad]) => ({ idProducto: Number(id), cantidad }))
    if (items.length === 0) { setError('Selecciona al menos un producto a devolver'); return }
    try {
      setIsLoading(true)
      await procesarDevolucion(venta.folio, items)
      onExito('Devolución procesada correctamente')
      setVenta(null); setFolio(''); setCantidades({})
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar la devolución')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input type="number" value={folio} onChange={e => setFolio(e.target.value)}
          placeholder="Número de folio de la venta"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <Button onClick={handleBuscar} isLoading={isLoading} variant="secondary">Buscar</Button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {venta && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">Selecciona los productos a devolver:</p>
          {venta.lineas?.map(linea => {
            const idProd = linea.idProducto || linea.id_producto
            return (
              <div key={idProd} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium">{linea.nombre}</p>
                  <p className="text-xs text-gray-400">Vendidos: {linea.cantidad} · {formatCurrency(linea.precioUnitario)} c/u</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-500">Devolver:</label>
                  <input type="number" min="0" max={linea.cantidad}
                    value={cantidades[idProd] || 0}
                    onChange={e => setCantidades(prev => ({ ...prev, [idProd]: Number(e.target.value) }))}
                    className="w-16 border border-gray-300 rounded px-2 py-1 text-sm text-center" />
                </div>
              </div>
            )
          })}
          <Button onClick={handleDevolucion} isLoading={isLoading} variant="danger" className="w-full">
            Procesar devolución
          </Button>
        </div>
      )}
    </div>
  )
}

export default DevolucionForm
