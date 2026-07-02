import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { abrirTurno as apiAbrirTurno, cerrarTurno as apiCerrarTurno, listarTurnos } from '../services/corteCaja.api'
import { useAuth } from './AuthContext'

const CajaContext = createContext(null)

// Gestiona el turno de caja activo del usuario (HU-17, RN-02)
export const CajaProvider = ({ children }) => {
  const { usuario } = useAuth()
  const [turnoActivo, setTurnoActivo] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Consulta si el usuario tiene un turno abierto al iniciar sesión
  const cargarTurnoActivo = useCallback(async () => {
    if (!usuario) { setTurnoActivo(null); return }
    try {
      setIsLoading(true)
      const turnos = await listarTurnos()
      const abierto = turnos.find(t => t.estado === 'abierto' && t.id_usuario === usuario.id)
      setTurnoActivo(abierto || null)
    } catch {
      setTurnoActivo(null)
    } finally {
      setIsLoading(false)
    }
  }, [usuario])

  useEffect(() => { cargarTurnoActivo() }, [cargarTurnoActivo])

  const abrirTurno = async (fondoInicial) => {
    const turno = await apiAbrirTurno(fondoInicial)
    setTurnoActivo(turno)
    return turno
  }

  const cerrarTurno = async (payload) => {
    if (!turnoActivo) throw new Error('No hay turno activo')
    const resultado = await apiCerrarTurno(turnoActivo.id_corte, payload)
    setTurnoActivo(null)
    return resultado
  }

  return (
    <CajaContext.Provider value={{ turnoActivo, isLoading, abrirTurno, cerrarTurno, cargarTurnoActivo }}>
      {children}
    </CajaContext.Provider>
  )
}

export const useCaja = () => {
  const ctx = useContext(CajaContext)
  if (!ctx) throw new Error('useCaja debe usarse dentro de CajaProvider')
  return ctx
}
