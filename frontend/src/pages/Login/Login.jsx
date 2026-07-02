import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/common/Button/Button'

// Pantalla de inicio de sesión (TF1.2, HU-21)
const Login = () => {
  const { login, usuario } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Si ya hay sesión activa, redirigir al dashboard
  useEffect(() => {
    if (usuario) navigate('/dashboard', { replace: true })
  }, [usuario, navigate])

  // Mostrar mensaje si la sesión expiró
  useEffect(() => {
    if (searchParams.get('expired')) setError('Tu sesión ha expirado. Inicia sesión nuevamente.')
  }, [searchParams])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Ingresa tu correo y contraseña'); return }
    try {
      setIsLoading(true)
      await login(email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      // Mensaje genérico sin revelar si el usuario existe (HU-21)
      setError('Credenciales incorrectas')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-indigo-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">💎</div>
          <h1 className="text-2xl font-bold text-gray-800">POS Bisutería</h1>
          <p className="text-gray-500 text-sm mt-1">ITH Sistema y Computación</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <Button type="submit" isLoading={isLoading} className="w-full">
            Iniciar sesión
          </Button>
        </form>
      </div>
    </div>
  )
}

export default Login
