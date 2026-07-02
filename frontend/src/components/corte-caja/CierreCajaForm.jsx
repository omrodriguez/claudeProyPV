import { useState, useMemo } from 'react'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'

// Formulario de cierre de turno con arqueo en tiempo real (TF3.3, HU-18, RN-06)
const CierreCajaForm = ({ turno, onCerrar, isLoading }) => {
  const [efectivoContado, setEfectivoContado] = useState('')
  const [comentario, setComentario] = useState('')
  const [errores, setErrores] = useState({})

  const efectivoEsperado = useMemo(() => {
    return Math.round((Number(turno?.fondo_inicial || 0) + Number(turno?.total_ventas_efectivo || 0)) * 100) / 100
  }, [turno])

  const contado = Number(efectivoContado) || 0
  const diferencia = Math.round((contado - efectivoEsperado) * 100) / 100
  const hayFaltante = efectivoContado !== '' && diferencia < 0
  const haySobrante = efectivoContado !== '' && diferencia > 0
  const sinDiferencia = efectivoContado !== '' && diferencia === 0

  const puedeGuardar = efectivoContado !== '' && (!hayFaltante || comentario.trim() !== '')

  const handleCerrar = () => {
    const errs = {}
    if (efectivoContado === '') errs.efectivo = 'Ingresa el monto contado'
    if (hayFaltante && !comentario.trim()) errs.comentario = 'El comentario es obligatorio cuando hay faltante'
    if (Object.keys(errs).length) { setErrores(errs); return }
    setErrores({})
    onCerrar({ totalEfectivoContado: contado, comentarioDiferencia: comentario || undefined })
  }

  return (
    <div className="space-y-5">
      {/* Resumen del turno */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Fondo inicial', value: turno?.fondo_inicial },
          { label: 'Ventas efectivo', value: turno?.total_ventas_efectivo },
          { label: 'Ventas tarjeta', value: turno?.total_ventas_tarjeta },
          { label: 'Total esperado', value: efectivoEsperado, highlight: true },
        ].map(({ label, value, highlight }) => (
          <div key={label} className={`rounded-lg p-3 ${highlight ? 'bg-indigo-50 border border-indigo-200' : 'bg-gray-50'}`}>
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`font-semibold text-sm ${highlight ? 'text-indigo-700' : 'text-gray-800'}`}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>

      {/* Arqueo físico */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Efectivo contado físicamente</label>
        <input
          type="number" value={efectivoContado} onChange={e => setEfectivoContado(e.target.value)}
          placeholder="0.00" min="0" step="0.01"
          className={`w-full border rounded-lg px-4 py-3 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] ${errores.efectivo ? 'border-red-400' : 'border-gray-300'}`}
        />
        {errores.efectivo && <p className="text-xs text-red-500 mt-1">{errores.efectivo}</p>}
      </div>

      {/* Diferencia en tiempo real */}
      {efectivoContado !== '' && (
        <div className={`rounded-xl p-4 text-center border-2 ${hayFaltante ? 'bg-red-50 border-red-300' : haySobrante ? 'bg-green-50 border-green-300' : 'bg-green-50 border-green-300'}`}>
          <p className="text-xs text-gray-500 mb-1">Diferencia</p>
          <p className={`text-2xl font-bold ${hayFaltante ? 'text-red-600' : 'text-green-600'}`}>
            {hayFaltante ? `Faltante: ${formatCurrency(Math.abs(diferencia))}` :
             haySobrante ? `Sobrante: ${formatCurrency(diferencia)}` : 'Sin diferencia ✓'}
          </p>
        </div>
      )}

      {/* Comentario obligatorio si hay faltante */}
      {hayFaltante && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Comentario sobre el faltante <span className="text-red-500">*</span>
          </label>
          <textarea
            value={comentario} onChange={e => setComentario(e.target.value)}
            placeholder="Explica el motivo del faltante..."
            rows={3}
            className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errores.comentario ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errores.comentario && <p className="text-xs text-red-500 mt-1">{errores.comentario}</p>}
        </div>
      )}

      <Button onClick={handleCerrar} disabled={!puedeGuardar} isLoading={isLoading} variant="danger" className="w-full">
        Cerrar turno
      </Button>
    </div>
  )
}

export default CierreCajaForm
