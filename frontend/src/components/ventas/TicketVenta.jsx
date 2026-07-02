import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'

// Ticket de venta imprimible (TF2.7, HU-11, RT-11)
const TicketVenta = ({ ticket, onCerrar }) => {
  if (!ticket) return null

  const handleImprimir = () => window.print()

  const metodos = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', mixto: 'Mixto' }

  return (
    <div>
      {/* Vista de pantalla */}
      <div className="no-print space-y-4">
        <div className="bg-gray-50 rounded-xl p-5 font-mono text-sm">
          <div className="text-center border-b pb-3 mb-3">
            <p className="font-bold text-lg">POS Bisutería</p>
            <p className="text-gray-500 text-xs">ITH Sistema y Computación</p>
            <p className="text-xs mt-1">Folio: #{ticket.folio}</p>
            <p className="text-xs text-gray-400">{formatDate(ticket.fecha)}</p>
          </div>

          <div className="space-y-1 mb-3">
            {ticket.lineas?.map((linea, i) => (
              <div key={i} className="flex justify-between">
                <div>
                  <p className="font-medium">{linea.nombre}</p>
                  <p className="text-xs text-gray-400">{linea.cantidad} × {formatCurrency(linea.precioUnitario)}</p>
                </div>
                <p className="font-medium">{formatCurrency(linea.subtotal)}</p>
              </div>
            ))}
          </div>

          <div className="border-t pt-3 space-y-1">
            <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatCurrency(ticket.subtotal)}</span></div>
            {ticket.descuento > 0 && <div className="flex justify-between text-green-600"><span>Descuento</span><span>− {formatCurrency(ticket.descuento)}</span></div>}
            <div className="flex justify-between font-bold text-base border-t pt-1"><span>TOTAL</span><span>{formatCurrency(ticket.total)}</span></div>
            <div className="flex justify-between text-gray-500 text-xs"><span>Pago ({metodos[ticket.metodoPago]})</span><span>{formatCurrency(ticket.montoEfectivo + ticket.montoTarjeta)}</span></div>
            {ticket.cambio > 0 && <div className="flex justify-between font-medium text-green-600"><span>Cambio</span><span>{formatCurrency(ticket.cambio)}</span></div>}
          </div>

          <div className="text-center mt-4 text-xs text-gray-400 border-t pt-3">
            ¡Gracias por su compra!
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" onClick={onCerrar} className="flex-1">Nueva venta</Button>
          <Button variant="primary" onClick={handleImprimir} className="flex-1">🖨️ Imprimir</Button>
        </div>
      </div>

      {/* Vista de impresión: solo el ticket (RT-11) */}
      <div className="print-only font-mono text-xs leading-relaxed">
        <div className="text-center mb-2">
          <p className="font-bold">POS Bisutería</p>
          <p>ITH Sistema y Computación</p>
          <p>Folio: #{ticket.folio}</p>
          <p>{formatDate(ticket.fecha)}</p>
          <p>{'─'.repeat(32)}</p>
        </div>
        {ticket.lineas?.map((l, i) => (
          <div key={i}>
            <p>{l.nombre}</p>
            <p className="flex justify-between"><span>{l.cantidad} x {formatCurrency(l.precioUnitario)}</span><span>{formatCurrency(l.subtotal)}</span></p>
          </div>
        ))}
        <p>{'─'.repeat(32)}</p>
        <p className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(ticket.subtotal)}</span></p>
        {ticket.descuento > 0 && <p className="flex justify-between"><span>Descuento</span><span>-{formatCurrency(ticket.descuento)}</span></p>}
        <p className="flex justify-between font-bold"><span>TOTAL</span><span>{formatCurrency(ticket.total)}</span></p>
        <p className="flex justify-between"><span>Pago</span><span>{formatCurrency(ticket.montoEfectivo + ticket.montoTarjeta)}</span></p>
        {ticket.cambio > 0 && <p className="flex justify-between"><span>Cambio</span><span>{formatCurrency(ticket.cambio)}</span></p>}
        <p>{'─'.repeat(32)}</p>
        <p className="text-center">¡Gracias por su compra!</p>
      </div>
    </div>
  )
}

export default TicketVenta
