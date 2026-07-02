import { useState, useCallback } from 'react'
import { listarTurnos, obtenerReporte } from '../services/corteCaja.api'

// Hook para historial y reportes de corte de caja (TF3.x)
const useCorteCaja = () => {
  const [turnos, setTurnos] = useState([])
  const [reporte, setReporte] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const cargarTurnos = useCallback(async (filtros = {}) => {
    try {
      setIsLoading(true)
      setError(null)
      const data = await listarTurnos(filtros)
      setTurnos(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar turnos')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const cargarReporte = useCallback(async (id) => {
    try {
      setIsLoading(true)
      const data = await obtenerReporte(id)
      setReporte(data)
      return data
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar reporte')
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { turnos, reporte, isLoading, error, cargarTurnos, cargarReporte }
}

export default useCorteCaja
