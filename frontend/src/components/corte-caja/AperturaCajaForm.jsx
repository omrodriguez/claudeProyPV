import { useState } from 'react'
import Button from '../common/Button/Button'
import { formatCurrency } from '../../utils/formatCurrency'

// Formulario de apertura de turno de caja (TF3.2, HU-17)
const AperturaCajaForm = ({ onAbrir, isLoading }) => {
  const [fondoInicial, setFondoInicial] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (fondoInicial === '' || Number(fondoInicial) < 0) {
      setError('El fondo inicial debe ser un valor de $0 o mayor')
      return
    }
    setError('')
    onAbrir(Number(fondoInicial))
  }

  return (
    <div className="max-w-sm mx-auto">
      <div className="text-center mb-6">
        <p className="text-5xl mb-2">💰</p>
        <h2 className="text-xl font-bold text-gray-800">Abrir turno de caja</h2>
        <p className="text-gray-500 text-sm mt-1">Ingresa el efectivo con el que inicias el turno</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fondo inicial</label>
          <input
            type="number" value={fondoInicial} onChange={e => setFondoInicial(e.target.value)}
            placeholder="0.00" min="0" step="0.01"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
            autoFocus
          />
          {fondoInicial !== '' && <p className="text-xs text-gray-400 mt-1">= {formatCurrency(fondoInicial)}</p>}
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button type="submit" isLoading={isLoading} className="w-full">Abrir turno</Button>
      </form>
    </div>
  )
}

export default AperturaCajaForm
