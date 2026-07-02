import { useState } from 'react'
import ProductoSearchBar from '../productos/ProductoSearchBar'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'

// Formulario de entrada de mercancía (TF5.2, HU-13)
const EntradaInventarioForm = ({ onGuardar, onCancelar, isLoading }) => {
  const [producto, setProducto] = useState(null)
  const [form, setForm] = useState({ cantidad: '', proveedor: '', costoUnitario: '', comentario: '' })
  const [errores, setErrores] = useState({})

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const stockResultante = producto && form.cantidad
    ? producto.stock_actual + Number(form.cantidad)
    : null

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!producto) errs.producto = 'Selecciona un producto'
    if (!form.cantidad || Number(form.cantidad) <= 0) errs.cantidad = 'La cantidad debe ser mayor a 0'
    if (!form.proveedor.trim()) errs.proveedor = 'El proveedor es obligatorio'
    if (form.costoUnitario === '' || Number(form.costoUnitario) < 0) errs.costoUnitario = 'Ingresa el costo unitario'
    if (Object.keys(errs).length) { setErrores(errs); return }
    setErrores({})
    await onGuardar({
      idProducto: producto.id_producto,
      cantidad: Number(form.cantidad),
      proveedor: form.proveedor.trim(),
      costoUnitario: Number(form.costoUnitario),
      comentario: form.comentario.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Producto *</label>
        <ProductoSearchBar onSeleccionar={setProducto} placeholder="Buscar producto a reabastecer..." />
        {errores.producto && <p className="text-xs text-red-500 mt-1">{errores.producto}</p>}
      </div>

      {producto && (
        <div className="bg-indigo-50 rounded-lg p-3 flex justify-between items-center">
          <div>
            <p className="font-medium text-sm text-gray-800">{producto.nombre}</p>
            <p className="text-xs text-gray-400">Stock actual: {producto.stock_actual} uds.</p>
          </div>
          <button type="button" onClick={() => setProducto(null)} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
      )}

      {['cantidad', 'proveedor', 'costoUnitario'].map(field => {
        const labels = { cantidad: 'Cantidad a ingresar *', proveedor: 'Proveedor *', costoUnitario: 'Costo unitario *' }
        const types = { cantidad: 'number', proveedor: 'text', costoUnitario: 'number' }
        const extras = { cantidad: { min: '1', step: '1' }, costoUnitario: { min: '0', step: '0.01' } }
        return (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{labels[field]}</label>
            <input type={types[field]} value={form[field]} onChange={set(field)} {...(extras[field] || {})}
              className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] ${errores[field] ? 'border-red-400' : 'border-gray-300'}`} />
            {errores[field] && <p className="text-xs text-red-500 mt-1">{errores[field]}</p>}
          </div>
        )
      })}

      {stockResultante !== null && (
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500">Stock resultante</p>
          <p className="text-xl font-bold text-green-600">{stockResultante} unidades</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Comentario</label>
        <textarea value={form.comentario} onChange={set('comentario')} rows={2} placeholder="Opcional..."
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={onCancelar} className="flex-1">Cancelar</Button>
        <Button type="submit" isLoading={isLoading} className="flex-1">Registrar entrada</Button>
      </div>
    </form>
  )
}

export default EntradaInventarioForm
