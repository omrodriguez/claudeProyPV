import { useEffect, useState } from 'react'
import useProductos from '../../hooks/useProductos'
import ProductoList from '../../components/productos/ProductoList'
import ProductoForm from '../../components/productos/ProductoForm'
import Modal from '../../components/common/Modal/Modal'
import Button from '../../components/common/Button/Button'
import Toast from '../../components/common/Toast/Toast'
import { useToast } from '../../components/common/Toast/Toast'
import { listarCategorias } from '../../services/productos.api'

// Página de gestión de catálogo (TF4.5, HU-01 a HU-05)
const Productos = () => {
  const { productos, isLoading, buscarProductos, crear, actualizar, desactivar } = useProductos()
  const { toast, showToast, hideToast } = useToast()
  const [categorias, setCategorias] = useState([])
  const [modalForm, setModalForm] = useState(false)
  const [modalConfirmar, setModalConfirmar] = useState(false)
  const [productoActivo, setProductoActivo] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    buscarProductos()
    listarCategorias().then(setCategorias).catch(() => {})
  }, [])

  const handleNuevo = () => { setProductoActivo(null); setModalForm(true) }
  const handleEditar = (p) => { setProductoActivo(p); setModalForm(true) }
  const handleDesactivar = (p) => { setProductoActivo(p); setModalConfirmar(true) }

  const handleGuardar = async (payload) => {
    setIsSaving(true)
    try {
      if (productoActivo) {
        await actualizar(productoActivo.id_producto, payload)
        showToast('Producto actualizado correctamente')
      } else {
        await crear(payload)
        showToast('Producto creado correctamente')
      }
      setModalForm(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmarDesactivar = async () => {
    try {
      await desactivar(productoActivo.id_producto)
      showToast('Producto desactivado correctamente')
      setModalConfirmar(false)
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al desactivar', 'error')
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Catálogo de Productos</h1>
        <Button onClick={handleNuevo}>+ Nuevo producto</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <ProductoList
          productos={productos}
          categorias={categorias}
          isLoading={isLoading}
          onEditar={handleEditar}
          onDesactivar={handleDesactivar}
          onBuscar={buscarProductos}
        />
      </div>

      <Modal isOpen={modalForm} onClose={() => setModalForm(false)} title={productoActivo ? 'Editar producto' : 'Nuevo producto'} size="lg">
        <ProductoForm producto={productoActivo} onGuardar={handleGuardar} onCancelar={() => setModalForm(false)} isLoading={isSaving} />
      </Modal>

      <Modal isOpen={modalConfirmar} onClose={() => setModalConfirmar(false)} title="Desactivar producto" size="sm">
        <p className="text-gray-600 mb-2">¿Deseas desactivar <strong>{productoActivo?.nombre}</strong>?</p>
        <p className="text-sm text-gray-400 mb-6">El historial de ventas se conservará.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setModalConfirmar(false)} className="flex-1">Cancelar</Button>
          <Button variant="danger" onClick={handleConfirmarDesactivar} className="flex-1">Desactivar</Button>
        </div>
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}

export default Productos
