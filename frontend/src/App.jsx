import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CajaProvider } from './context/CajaContext'
import AppRoutes from './routes/AppRoutes'

// Punto de entrada de la aplicación: proveedores de contexto y router
const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <CajaProvider>
        <AppRoutes />
      </CajaProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
