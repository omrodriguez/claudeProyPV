import { useState } from 'react'
import Button from '../common/Button/Button'
import Modal from '../common/Modal/Modal'
import { formatCurrency } from '../../utils/formatCurrency'

// Carrito de venta con control de cantidades (TF2.4, HU-06, RN-01)
const CarritoVenta = ({ items, subtotal, descuento, total, onCambiarCantidad, onQuitarItem, onCancelar, onCobrar }) => {
  const [confirmarCancelar, setConfirmarCancelar] = useState(false)

  return (
    <div className="flex flex-col h-full">
      {/* Lista de productos en el carrito */}
      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {items.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p className="text-4xl mb-2">🛒</p>
            <p className="text-sm">Busca un producto para agregar</p>
          </div>
        ) : (
          items.map(item => (
            <div key={item.idProducto} className="bg-white rounded-lg p-3 border border-gray-100 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{item.nombre}</p>
                <p className="text-xs text-gray-400">{formatCurrency(item.precioUnitario)} c/u</p>
              </div>

              {/* Selector de cantidad + / − (RT-15: botones grandes para táctil) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCambiarCantidad(item.idProducto, item.cantidad - 1)}
                  className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-lg flex items-center justify-center"
                >−</button>
                <span className="w-8 text-center text-sm font-semibold">{item.cantidad}</span>
                <button
                  onClick={() => onCambiarCantidad(item.idProducto, item.cantidad + 1)}
                  disabled={item.cantidad >= item.stockDisponible}
                  className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-lg flex items-center justify-center disabled:opacity-40"
                >+</button>
              </div>

              <div className="text-right w-20">
                <p className="text-sm font-semibold text-gray-800">{formatCurrency(item.precioUnitario * item.cantidad)}</p>
              </div>

              <button onClick={() => onQuitarItem(item.idProducto)} className="text-red-400 hover:text-red-600 p-1">✕</button>
            </div>
          ))
        )}
      </div>

      {/* Totales y botones */}
      {items.length > 0 && (
        <div className="border-t pt-4 mt-4 space-y-3">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
            </div>
            {descuento > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Descuento</span><span>− {formatCurrency(descuento)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg text-gray-800 border-t pt-2">
              <span>Total</span><span>{formatCurrency(total)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setConfirmarCancelar(true)} className="flex-1">
              Cancelar
            </Button>
            <Button variant="primary" onClick={onCobrar} className="flex-1">
              Cobrar
            </Button>
          </div>
        </div>
      )}

      {/* Modal de confirmación de cancelación */}
      <Modal isOpen={confirmarCancelar} onClose={() => setConfirmarCancelar(false)} title="Cancelar venta">
        <p className="text-gray-600 mb-6">¿Estás seguro de que deseas cancelar la venta? Se perderán los productos del carrito.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setConfirmarCancelar(false)} className="flex-1">No, continuar</Button>
          <Button variant="danger" onClick={() => { onCancelar(); setConfirmarCancelar(false) }} className="flex-1">Sí, cancelar</Button>
        </div>
      </Modal>
    </div>
  )
}

export default CarritoVenta
