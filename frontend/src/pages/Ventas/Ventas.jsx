import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCaja } from '../../context/CajaContext'
import useVentas from '../../hooks/useVentas'
import ProductoSearchBar from '../../components/productos/ProductoSearchBar'
import CarritoVenta from '../../components/ventas/CarritoVenta'
import PagoForm from '../../components/ventas/PagoForm'
import TicketVenta from '../../components/ventas/TicketVenta'
import DevolucionForm from '../../components/ventas/DevolucionForm'
import Modal from '../../components/common/Modal/Modal'
import Button from '../../components/common/Button/Button'
import Toast from '../../components/common/Toast/Toast'
import { useToast } from '../../components/common/Toast/Toast'
import { crearVenta, obtenerTicket } from '../../services/ventas.api'

// Página principal del punto de venta (TF2.6, HU-06 a HU-11)
const Ventas = () => {
  const { esAdmin } = useAuth()
  const { turnoActivo } = useCaja()
  const navigate = useNavigate()
  const { toast, showToast, hideToast } = useToast()

  const { items, subtotal, total, descuento, agregarItem, quitarItem, cambiarCantidad, limpiarCarrito } = useVentas()

  const [mostrarPago, setMostrarPago] = useState(false)
  const [ticket, setTicket] = useState(null)
  const [mostrarTicket, setMostrarTicket] = useState(false)
  const [mostrarDevolucion, setMostrarDevolucion] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Bloquear si no hay turno abierto (RN-02)
  if (!turnoActivo) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center bg-white rounded-2xl p-10 shadow-sm max-w-md">
        <p className="text-5xl mb-4">💰</p>
        <h2 className="text-xl font-bold text-gray-800 mb-2">No hay turno de caja abierto</h2>
        <p className="text-gray-500 text-sm mb-6">Debes abrir un turno antes de registrar ventas.</p>
        <Button onClick={() => navigate('/corte-caja')}>Abrir turno de caja</Button>
      </div>
    </div>
  )

  const handleCobrar = () => {
    if (items.length === 0) return
    setMostrarPago(true)
  }

  const handleConfirmarPago = async (pagoData) => {
    try {
      setIsLoading(true)
      const venta = await crearVenta({
        items: items.map(i => ({ idProducto: i.idProducto, cantidad: i.cantidad })),
        metodoPago: pagoData.metodoPago,
        montoEfectivo: pagoData.montoEfectivo,
        montoTarjeta: pagoData.montoTarjeta,
        descuento: pagoData.descuento,
        userAuthDescuento: pagoData.userAuthDescuento,
      })
      // Obtener el ticket completo con los datos del backend
      const ticketData = await obtenerTicket(venta.id_venta)
      setTicket(ticketData)
      setMostrarPago(false)
      setMostrarTicket(true)
      limpiarCarrito()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al registrar la venta', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleNuevaVenta = () => {
    setMostrarTicket(false)
    setTicket(null)
  }

  return (
    <div className="flex h-full">
      {/* Panel izquierdo: búsqueda */}
      <div className="flex-1 flex flex-col p-5 gap-4 bg-gray-50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Punto de Venta</h1>
          {esAdmin && (
            <Button variant="ghost" onClick={() => setMostrarDevolucion(true)}>
              Devoluciones
            </Button>
          )}
        </div>
        <ProductoSearchBar onSeleccionar={(p) => agregarItem(p, 1)} />
        <div className="text-xs text-gray-400 text-center">
          💡 También puedes usar el lector de código de barras
        </div>
      </div>

      {/* Panel derecho: carrito */}
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col p-5">
        <h2 className="text-base font-semibold text-gray-700 mb-4">
          Carrito {items.length > 0 && <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full ml-1">{items.length}</span>}
        </h2>
        <div className="flex-1 min-h-0">
          <CarritoVenta
            items={items}
            subtotal={subtotal}
            descuento={descuento}
            total={total}
            onCambiarCantidad={cambiarCantidad}
            onQuitarItem={quitarItem}
            onCancelar={limpiarCarrito}
            onCobrar={handleCobrar}
          />
        </div>
      </div>

      {/* Modal de pago */}
      <Modal isOpen={mostrarPago} onClose={() => setMostrarPago(false)} title="Registrar pago">
        <PagoForm
          total={total}
          onConfirmar={handleConfirmarPago}
          onCancelar={() => setMostrarPago(false)}
          isLoading={isLoading}
        />
      </Modal>

      {/* Modal del ticket */}
      <Modal isOpen={mostrarTicket} onClose={handleNuevaVenta} title="Venta completada ✓" size="sm">
        <TicketVenta ticket={ticket} onCerrar={handleNuevaVenta} />
      </Modal>

      {/* Modal de devoluciones */}
      <Modal isOpen={mostrarDevolucion} onClose={() => setMostrarDevolucion(false)} title="Procesar devolución" size="lg">
        <DevolucionForm onExito={(msg) => { setMostrarDevolucion(false); showToast(msg) }} />
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}

export default Ventas
