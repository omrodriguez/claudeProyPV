import { useEffect, useState } from 'react'
import { listarProductos } from '../../services/productos.api'
import { registrarEntrada, registrarAjuste, obtenerAlertas, obtenerMovimientos } from '../../services/inventario.api'
import AlertaStockBajo from '../../components/inventario/AlertaStockBajo'
import EntradaInventarioForm from '../../components/inventario/EntradaInventarioForm'
import AjusteInventarioForm from '../../components/inventario/AjusteInventarioForm'
import HistorialMovimientos from '../../components/inventario/HistorialMovimientos'
import Modal from '../../components/common/Modal/Modal'
import Button from '../../components/common/Button/Button'
import Table from '../../components/common/Table/Table'
import Toast from '../../components/common/Toast/Toast'
import { useToast } from '../../components/common/Toast/Toast'
import { formatCurrency } from '../../utils/formatCurrency'

// Página de inventario (TF5.6, HU-13 a HU-16)
const Inventario = () => {
  const [productos, setProductos] = useState([])
  const [alertas, setAlertas] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [modalEntrada, setModalEntrada] = useState(false)
  const [modalAjuste, setModalAjuste] = useState(false)
  const [modalHistorial, setModalHistorial] = useState(false)
  const [productoHistorial, setProductoHistorial] = useState(null)
  const [movimientos, setMovimientos] = useState([])
  const [loadingMov, setLoadingMov] = useState(false)
  const { toast, showToast, hideToast } = useToast()

  const cargar = async () => {
    try {
      setIsLoading(true)
      const [prods, alts] = await Promise.all([listarProductos(), obtenerAlertas()])
      setProductos(prods)
      setAlertas(alts)
    } catch { showToast('Error al cargar inventario', 'error') }
    finally { setIsLoading(false) }
  }

  useEffect(() => { cargar() }, [])

  const handleEntrada = async (payload) => {
    setIsSaving(true)
    try {
      await registrarEntrada(payload)
      showToast('Entrada registrada correctamente')
      setModalEntrada(false)
      cargar()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al registrar entrada', 'error')
    } finally { setIsSaving(false) }
  }

  const handleAjuste = async (payload) => {
    setIsSaving(true)
    try {
      await registrarAjuste(payload)
      showToast('Ajuste registrado correctamente')
      setModalAjuste(false)
      cargar()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al registrar ajuste', 'error')
    } finally { setIsSaving(false) }
  }

  const handleVerMovimientos = async (producto) => {
    setProductoHistorial(producto)
    setModalHistorial(true)
    setLoadingMov(true)
    try {
      const data = await obtenerMovimientos(producto.id_producto)
      setMovimientos(data)
    } catch { showToast('Error al cargar movimientos', 'error') }
    finally { setLoadingMov(false) }
  }

  const columnas = [
    { key: 'sku', label: 'SKU' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'categoria', label: 'Categoría', render: r => r.categoria || '—' },
    { key: 'precio_venta', label: 'Precio', render: r => formatCurrency(r.precio_venta) },
    { key: 'stock_actual', label: 'Stock', render: r =>
      <span className={r.stock_actual <= r.stock_minimo ? 'text-red-600 font-bold' : 'text-gray-800 font-semibold'}>
        {r.stock_actual}
      </span>
    },
    { key: 'stock_minimo', label: 'Mín.' },
    { key: 'acciones', label: '', render: r =>
      <button onClick={() => handleVerMovimientos(r)} className="text-indigo-600 hover:underline text-sm">Movimientos</button>
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Inventario</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setModalAjuste(true)}>Ajustar inventario</Button>
          <Button onClick={() => setModalEntrada(true)}>+ Registrar entrada</Button>
        </div>
      </div>

      <AlertaStockBajo productos={alertas} />

      <div className="bg-white rounded-xl shadow-sm p-6">
        <Table columns={columnas} data={productos} isLoading={isLoading} emptyMessage="No hay productos en el catálogo" />
      </div>

      <Modal isOpen={modalEntrada} onClose={() => setModalEntrada(false)} title="Registrar entrada de mercancía" size="lg">
        <EntradaInventarioForm onGuardar={handleEntrada} onCancelar={() => setModalEntrada(false)} isLoading={isSaving} />
      </Modal>
      <Modal isOpen={modalAjuste} onClose={() => setModalAjuste(false)} title="Ajuste manual de inventario" size="lg">
        <AjusteInventarioForm onGuardar={handleAjuste} onCancelar={() => setModalAjuste(false)} isLoading={isSaving} />
      </Modal>
      <Modal isOpen={modalHistorial} onClose={() => setModalHistorial(false)} title={`Movimientos: ${productoHistorial?.nombre}`} size="xl">
        <HistorialMovimientos movimientos={movimientos} isLoading={loadingMov} />
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}

export default Inventario
