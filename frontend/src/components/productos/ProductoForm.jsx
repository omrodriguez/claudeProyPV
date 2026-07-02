import { useState, useEffect } from 'react'
import Button from '../common/Button/Button'
import { listarCategorias } from '../../services/productos.api'

// Formulario reutilizable para crear y editar productos (TF4.4, HU-01, HU-03, RN-09)
const ProductoForm = ({ producto, onGuardar, onCancelar, isLoading }) => {
  const [form, setForm] = useState({
    sku: '', nombre: '', categoria: '', descripcion: '',
    precioVenta: '', costo: '', stockActual: '0', stockMinimo: '0',
  })
  const [categorias, setCategorias] = useState([])
  const [nuevaCategoria, setNuevaCategoria] = useState(false)
  const [errores, setErrores] = useState({})

  // Rellenar formulario si se está editando
  useEffect(() => {
    if (producto) {
      setForm({
        sku: producto.sku || '',
        nombre: producto.nombre || '',
        categoria: producto.categoria || '',
        descripcion: producto.descripcion || '',
        precioVenta: producto.precio_venta || '',
        costo: producto.costo || '0',
        stockActual: producto.stock_actual || '0',
        stockMinimo: producto.stock_minimo || '0',
      })
    }
  }, [producto])

  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => {})
  }, [])

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const validar = () => {
    const errs = {}
    if (!form.sku.trim()) errs.sku = 'El SKU es obligatorio'
    if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!form.precioVenta || Number(form.precioVenta) <= 0) errs.precioVenta = 'El precio de venta debe ser mayor a $0'
    if (Number(form.costo) < 0) errs.costo = 'El costo no puede ser negativo'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validar()
    if (Object.keys(errs).length) { setErrores(errs); return }
    setErrores({})
    try {
      await onGuardar({
        sku: form.sku.trim(),
        nombre: form.nombre.trim(),
        categoria: form.categoria.trim() || undefined,
        descripcion: form.descripcion.trim() || undefined,
        precioVenta: Number(form.precioVenta),
        costo: Number(form.costo),
        stockActual: Number(form.stockActual),
        stockMinimo: Number(form.stockMinimo),
      })
    } catch (err) {
      const msg = err.response?.data?.error || ''
      if (msg.includes('SKU')) setErrores({ sku: 'El SKU ya existe, ingrese uno diferente' })
      else setErrores({ general: msg || 'Error al guardar el producto' })
    }
  }

  const campo = (label, field, type = 'text', extra = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} value={form[field]} onChange={set(field)} {...extra}
        className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] ${errores[field] ? 'border-red-400 bg-red-50' : 'border-gray-300'}`} />
      {errores[field] && <p className="text-xs text-red-500 mt-1">{errores[field]}</p>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errores.general && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{errores.general}</div>}
      <div className="grid grid-cols-2 gap-4">
        {campo('SKU *', 'sku', 'text', { placeholder: 'Ej. COL-001', disabled: !!producto })}
        {campo('Nombre *', 'nombre', 'text', { placeholder: 'Ej. Collar Luna Plateado' })}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
        {nuevaCategoria ? (
          <div className="flex gap-2">
            <input type="text" value={form.categoria} onChange={set('categoria')} placeholder="Nueva categoría"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button type="button" onClick={() => setNuevaCategoria(false)} className="text-sm text-gray-500 hover:text-gray-700">↩ Lista</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <select value={form.categoria} onChange={set('categoria')}
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]">
              <option value="">Sin categoría</option>
              {categorias.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="button" onClick={() => setNuevaCategoria(true)} className="text-sm text-indigo-600 hover:underline whitespace-nowrap">+ Nueva</button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {campo('Precio de venta *', 'precioVenta', 'number', { min: '0.01', step: '0.01', placeholder: '0.00' })}
        {campo('Costo', 'costo', 'number', { min: '0', step: '0.01', placeholder: '0.00' })}
        {campo('Stock inicial', 'stockActual', 'number', { min: '0', step: '1', disabled: !!producto })}
        {campo('Stock mínimo (alerta)', 'stockMinimo', 'number', { min: '0', step: '1' })}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
        <textarea value={form.descripcion} onChange={set('descripcion')} rows={2} placeholder="Descripción opcional..."
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancelar} className="flex-1">Cancelar</Button>
        <Button type="submit" isLoading={isLoading} className="flex-1">{producto ? 'Guardar cambios' : 'Crear producto'}</Button>
      </div>
    </form>
  )
}

export default ProductoForm
