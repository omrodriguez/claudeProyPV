import { useState, useMemo } from 'react'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'

// Formulario de cobro con cálculo de cambio en tiempo real (TF2.5, HU-07, HU-08)
const PagoForm = ({ total, onConfirmar, onCancelar, isLoading }) => {
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [montoEfectivo, setMontoEfectivo] = useState('')
  const [montoTarjeta, setMontoTarjeta] = useState('')
  const [descuento, setDescuento] = useState('')
  const [userAuthDescuento, setUserAuthDescuento] = useState('')
  const [errores, setErrores] = useState({})

  const roundMoney = (v) => Math.round(Number(v) * 100) / 100

  // Cálculo reactivo del cambio (RT-04: sin errores de punto flotante)
  const efectivoPagado = roundMoney(Number(montoEfectivo) || 0)
  const tarjetaPagada = roundMoney(Number(montoTarjeta) || 0)
  const descuentoAplicado = roundMoney(Number(descuento) || 0)
  const totalFinal = roundMoney(total - descuentoAplicado)

  const totalPagado = useMemo(() => {
    if (metodoPago === 'efectivo') return efectivoPagado
    if (metodoPago === 'tarjeta') return tarjetaPagada
    return roundMoney(efectivoPagado + tarjetaPagada)
  }, [metodoPago, efectivoPagado, tarjetaPagada])

  const cambio = metodoPago !== 'tarjeta' ? Math.max(0, roundMoney(efectivoPagado - totalFinal)) : 0
  const pagoSuficiente = totalPagado >= totalFinal && totalFinal > 0

  const handleConfirmar = () => {
    const errs = {}
    if (descuentoAplicado > 0 && !userAuthDescuento) errs.userAuthDescuento = 'Requerido cuando hay descuento'
    if (!pagoSuficiente) errs.pago = 'El monto pagado es menor al total'
    if (Object.keys(errs).length) { setErrores(errs); return }
    setErrores({})

    onConfirmar({
      metodoPago,
      montoEfectivo: metodoPago === 'tarjeta' ? 0 : efectivoPagado,
      montoTarjeta: metodoPago === 'efectivo' ? 0 : tarjetaPagada,
      descuento: descuentoAplicado,
      userAuthDescuento: descuentoAplicado > 0 ? Number(userAuthDescuento) : null,
    })
  }

  const btnMetodo = (value, label) => (
    <button
      onClick={() => { setMetodoPago(value); setMontoEfectivo(''); setMontoTarjeta('') }}
      className={`flex-1 py-3 rounded-lg text-sm font-medium border-2 transition-colors min-h-[44px] ${metodoPago === value ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
    >{label}</button>
  )

  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 rounded-lg p-4 text-center">
        <p className="text-sm text-gray-600">Total a cobrar</p>
        <p className="text-3xl font-bold text-indigo-700">{formatCurrency(totalFinal)}</p>
      </div>

      {/* Método de pago */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Método de pago</p>
        <div className="flex gap-2">
          {btnMetodo('efectivo', '💵 Efectivo')}
          {btnMetodo('tarjeta', '💳 Tarjeta')}
          {btnMetodo('mixto', '🔀 Mixto')}
        </div>
      </div>

      {/* Campos de monto */}
      {(metodoPago === 'efectivo' || metodoPago === 'mixto') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {metodoPago === 'mixto' ? 'Monto en efectivo' : 'Monto recibido'}
          </label>
          <input type="number" value={montoEfectivo} onChange={e => setMontoEfectivo(e.target.value)}
            placeholder="0.00" min="0" step="0.01"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]" />
        </div>
      )}
      {(metodoPago === 'tarjeta' || metodoPago === 'mixto') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {metodoPago === 'mixto' ? 'Monto con tarjeta' : 'Monto en tarjeta'}
          </label>
          <input type="number" value={montoTarjeta} onChange={e => setMontoTarjeta(e.target.value)}
            placeholder="0.00" min="0" step="0.01"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]" />
        </div>
      )}

      {/* Cambio */}
      {metodoPago !== 'tarjeta' && efectivoPagado > 0 && (
        <div className={`rounded-lg p-3 text-center ${cambio > 0 ? 'bg-green-50' : 'bg-gray-50'}`}>
          <p className="text-xs text-gray-500">Cambio a entregar</p>
          <p className={`text-2xl font-bold ${cambio > 0 ? 'text-green-600' : 'text-gray-400'}`}>{formatCurrency(cambio)}</p>
        </div>
      )}

      {/* Descuento (opcional) */}
      <details className="border border-gray-200 rounded-lg">
        <summary className="px-4 py-3 text-sm text-gray-600 cursor-pointer">Aplicar descuento (opcional)</summary>
        <div className="px-4 pb-4 space-y-3">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Monto de descuento</label>
            <input type="number" value={descuento} onChange={e => setDescuento(e.target.value)}
              placeholder="0.00" min="0" step="0.01"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          {descuentoAplicado > 0 && (
            <div>
              <label className="block text-xs text-gray-600 mb-1">ID del administrador que autoriza (RN-04)</label>
              <input type="number" value={userAuthDescuento} onChange={e => setUserAuthDescuento(e.target.value)}
                placeholder="ID del administrador"
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errores.userAuthDescuento ? 'border-red-400' : 'border-gray-300'}`} />
              {errores.userAuthDescuento && <p className="text-xs text-red-500 mt-1">{errores.userAuthDescuento}</p>}
            </div>
          )}
        </div>
      </details>

      {errores.pago && <p className="text-sm text-red-500 text-center">{errores.pago}</p>}

      <div className="flex gap-3 pt-2">
        <Button variant="secondary" onClick={onCancelar} className="flex-1">Regresar</Button>
        <Button variant="success" onClick={handleConfirmar} disabled={!pagoSuficiente} isLoading={isLoading} className="flex-1">
          Confirmar pago
        </Button>
      </div>
    </div>
  )
}

export default PagoForm
