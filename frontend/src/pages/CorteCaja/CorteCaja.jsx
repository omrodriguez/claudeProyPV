import { useState, useEffect } from 'react'
import { useCaja } from '../../context/CajaContext'
import { useAuth } from '../../context/AuthContext'
import AperturaCajaForm from '../../components/corte-caja/AperturaCajaForm'
import CierreCajaForm from '../../components/corte-caja/CierreCajaForm'
import ReporteCorte from '../../components/corte-caja/ReporteCorte'
import Modal from '../../components/common/Modal/Modal'
import Toast from '../../components/common/Toast/Toast'
import { useToast } from '../../components/common/Toast/Toast'
import Table from '../../components/common/Table/Table'
import useCorteCaja from '../../hooks/useCorteCaja'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'

// Página de corte de caja (TF3.5, HU-17 a HU-20)
const CorteCaja = () => {
  const { turnoActivo, abrirTurno, cerrarTurno, cargarTurnoActivo } = useCaja()
  const { esAdmin } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  const { turnos, isLoading: loadingTurnos, cargarTurnos, cargarReporte, reporte } = useCorteCaja()
  const [isLoading, setIsLoading] = useState(false)
  const [reporteModal, setReporteModal] = useState(false)

  useEffect(() => { if (esAdmin) cargarTurnos() }, [esAdmin])

  const handleAbrir = async (fondoInicial) => {
    try {
      setIsLoading(true)
      await abrirTurno(fondoInicial)
      showToast('Turno abierto correctamente')
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al abrir el turno', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCerrar = async (payload) => {
    try {
      setIsLoading(true)
      await cerrarTurno(payload)
      showToast('Turno cerrado correctamente')
      if (esAdmin) cargarTurnos()
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al cerrar el turno', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerReporte = async (id) => {
    await cargarReporte(id)
    setReporteModal(true)
  }

  const columnasTurnos = [
    { key: 'id_corte', label: 'ID' },
    { key: 'fecha_apertura', label: 'Apertura', render: r => formatDate(r.fecha_apertura) },
    { key: 'fecha_cierre', label: 'Cierre', render: r => r.fecha_cierre ? formatDate(r.fecha_cierre) : '—' },
    { key: 'fondo_inicial', label: 'Fondo', render: r => formatCurrency(r.fondo_inicial) },
    { key: 'diferencia', label: 'Diferencia', render: r => r.diferencia !== null
        ? <span className={r.diferencia < 0 ? 'text-red-600 font-medium' : r.diferencia > 0 ? 'text-green-600 font-medium' : 'text-gray-500'}>
            {r.diferencia < 0 ? `Faltante ${formatCurrency(Math.abs(r.diferencia))}` :
             r.diferencia > 0 ? `Sobrante ${formatCurrency(r.diferencia)}` : 'Sin diferencia'}
          </span> : '—'
    },
    { key: 'estado', label: 'Estado', render: r =>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.estado === 'abierto' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {r.estado}
        </span>
    },
    { key: 'acciones', label: '', render: r => r.estado === 'cerrado' &&
        <button onClick={() => handleVerReporte(r.id_corte)} className="text-indigo-600 hover:underline text-sm">Ver reporte</button>
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Corte de Caja</h1>

      {/* Formulario principal: apertura o cierre según estado */}
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-lg">
        {turnoActivo
          ? <CierreCajaForm turno={turnoActivo} onCerrar={handleCerrar} isLoading={isLoading} />
          : <AperturaCajaForm onAbrir={handleAbrir} isLoading={isLoading} />
        }
      </div>

      {/* Historial de turnos (solo administradores) */}
      {esAdmin && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Historial de turnos</h2>
          <Table columns={columnasTurnos} data={turnos} isLoading={loadingTurnos} emptyMessage="No hay turnos registrados" />
        </div>
      )}

      <Modal isOpen={reporteModal} onClose={() => setReporteModal(false)} title="Reporte de turno">
        <ReporteCorte reporte={reporte} />
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}

export default CorteCaja
