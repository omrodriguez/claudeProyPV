import { useState } from 'react'
import ProductoSearchBar from '../productos/ProductoSearchBar'
import Button from '../common/Button/Button'

const MOTIVOS = ['merma', 'robo', 'error_conteo', 'otro']

// Formulario de ajuste manual de inventario (TF5.3, HU-14, RN-03, RN-05)
const AjusteInventarioForm = ({ onGuardar, onCancelar, isLoading }) => {
  const [producto, setProducto] = useState(null)
  const [cantidad, setCantidad] = useState('')
  const [motivo, setMotivo] = useState('')
  const [comentario, setComentario] = useState('')
  const [errores, setErrores] = useState({})

  const stockResultante = producto && cantidad !== ''
    ? producto.stock_actual + Number(cantidad)
    : null
  const resultanteNegativo = stockResultante !== null && stockResultante < 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!producto) errs.producto = 'Selecciona un producto'
    if (cantidad === '' || Number(cantidad) === 0) errs.cantidad = 'La cantidad no puede ser cero'
    if (!motivo) errs.motivo = 'El motivo es obligatorio'
    if (resultanteNegativo) errs.cantidad = 'El ajuste dejaría el stock en negativo'
    if (Object.keys(errs).length) { setErrores(errs); return }
    setErrores({})
    await onGuardar({
      idProducto: producto.id_producto,
      cantidad: Number(cantidad),
      motivo,
      comentario: comentario.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Producto *</label>
        <ProductoSearchBar onSeleccionar={setProducto} placeholder="Buscar producto a ajustar..." />
        {errores.producto && <p className="text-xs text-red-500 mt-1">{errores.producto}</p>}
      </div>

      {producto && (
        <div className="bg-indigo-50 rounded-lg p-3 flex justify-between items-center">
          <div>
            <p className="font-medium text-sm">{producto.nombre}</p>
            <p className="text-xs text-gray-400">Stock actual: {producto.stock_actual} uds.</p>
          </div>
          <button type="button" onClick={() => setProducto(null)} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Cantidad <span className="text-gray-400 font-normal">(negativo para merma)</span>
        </label>
        <input type="number" value={cantidad} onChange={e => setCantidad(e.target.value)} step="1" placeholder="Ej. -3 o +10"
          className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] ${errores.cantidad ? 'border-red-400' : 'border-gray-300'}`} />
        {errores.cantidad && <p className="text-xs text-red-500 mt-1">{errores.cantidad}</p>}
      </div>

      {stockResultante !== null && (
        <div className={`rounded-lg p-3 text-center ${resultanteNegativo ? 'bg-red-50 border border-red-200' : 'bg-green-50'}`}>
          <p className="text-xs text-gray-500">Stock resultante</p>
          <p className={`text-xl font-bold ${resultanteNegativo ? 'text-red-600' : 'text-green-600'}`}>{stockResultante} uds.</p>
          {resultanteNegativo && <p className="text-xs text-red-500 mt-1">El stock no puede quedar negativo</p>}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Motivo * (RN-05)</label>
        <select value={motivo} onChange={e => setMotivo(e.target.value)}
          className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] ${errores.motivo ? 'border-red-400' : 'border-gray-300'}`}>
          <option value="">Selecciona un motivo</option>
          {MOTIVOS.map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
        </select>
        {errores.motivo && <p className="text-xs text-red-500 mt-1">{errores.motivo}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Comentario adicional</label>
        <textarea value={comentario} onChange={e => setComentario(e.target.value)} rows={2} placeholder="Opcional..."
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={onCancelar} className="flex-1">Cancelar</Button>
        <Button type="submit" isLoading={isLoading} disabled={resultanteNegativo} className="flex-1">Guardar ajuste</Button>
      </div>
    </form>
  )
}

export default AjusteInventarioForm
