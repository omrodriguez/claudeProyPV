import Table from '../common/Table/Table'
import { formatDate } from '../../utils/formatDate'

const TIPOS = {
  entrada_compra: { label: 'Entrada', color: 'green' },
  salida_venta: { label: 'Venta', color: 'red' },
  devolucion: { label: 'Devolución', color: 'blue' },
  ajuste_manual: { label: 'Ajuste', color: 'orange' },
}

// Historial de movimientos de inventario de un producto (TF5.5, HU-16)
const HistorialMovimientos = ({ movimientos, isLoading }) => {
  const columnas = [
    { key: 'fecha', label: 'Fecha', render: r => formatDate(r.fecha_movimiento) },
    { key: 'tipo', label: 'Tipo', render: r => {
      const t = TIPOS[r.tipo_movimiento] || { label: r.tipo_movimiento, color: 'gray' }
      const colors = { green: 'bg-green-100 text-green-700', red: 'bg-red-100 text-red-700', blue: 'bg-blue-100 text-blue-700', orange: 'bg-orange-100 text-orange-700', gray: 'bg-gray-100 text-gray-700' }
      return <span className={`text-xs px-2 py-1 rounded-full font-medium ${colors[t.color]}`}>{t.label}</span>
    }},
    { key: 'cantidad', label: 'Cantidad', render: r =>
      <span className={r.cantidad > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
        {r.cantidad > 0 ? '+' : ''}{r.cantidad}
      </span>
    },
    { key: 'stock_resultante', label: 'Stock tras mov.' },
    { key: 'motivo', label: 'Motivo', render: r => r.motivo || r.proveedor || '—' },
    { key: 'usuario', label: 'Usuario', render: r => r.usuarios?.nombre_usuario || '—' },
  ]

  return <Table columns={columnas} data={movimientos} isLoading={isLoading} emptyMessage="No hay movimientos registrados" />
}

export default HistorialMovimientos
