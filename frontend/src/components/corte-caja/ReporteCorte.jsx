import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'
import Button from '../common/Button/Button'

// Reporte detallado de un turno cerrado (TF3.4, HU-19)
const ReporteCorte = ({ reporte }) => {
  if (!reporte) return null

  const esFaltante = reporte.diferencia < 0
  const esSobrante = reporte.diferencia > 0

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-400">Apertura</p>
          <p className="font-medium">{formatDate(reporte.fechaApertura)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-400">Cierre</p>
          <p className="font-medium">{formatDate(reporte.fechaCierre)}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Desglose por método de pago</div>
        {[
          { label: 'Fondo inicial', value: reporte.fondoInicial },
          { label: 'Ventas en efectivo', value: reporte.desglosePorMetodoPago?.efectivo },
          { label: 'Ventas con tarjeta', value: reporte.desglosePorMetodoPago?.tarjeta },
          { label: 'Ventas mixtas', value: reporte.desglosePorMetodoPago?.mixto },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between px-4 py-3 border-b last:border-0">
            <span className="text-sm text-gray-600">{label}</span>
            <span className="text-sm font-medium">{formatCurrency(value)}</span>
          </div>
        ))}
      </div>

      <div className="bg-indigo-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Efectivo esperado</span>
          <span className="font-medium">{formatCurrency(reporte.totalEfectivoEsperado)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Efectivo contado</span>
          <span className="font-medium">{formatCurrency(reporte.totalEfectivoContado)}</span>
        </div>
        <div className={`flex justify-between font-bold border-t pt-2 ${esFaltante ? 'text-red-600' : esSobrante ? 'text-green-600' : 'text-green-600'}`}>
          <span>Diferencia</span>
          <span>{esFaltante ? `Faltante: ${formatCurrency(Math.abs(reporte.diferencia))}` :
                 esSobrante ? `Sobrante: ${formatCurrency(reporte.diferencia)}` : 'Sin diferencia ✓'}</span>
        </div>
      </div>

      {reporte.comentarioDiferencia && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-xs text-yellow-700 font-medium mb-1">Comentario de diferencia</p>
          <p className="text-sm text-gray-700">{reporte.comentarioDiferencia}</p>
        </div>
      )}

      <Button onClick={() => window.print()} variant="secondary" className="w-full no-print">
        🖨️ Imprimir reporte
      </Button>
    </div>
  )
}

export default ReporteCorte
