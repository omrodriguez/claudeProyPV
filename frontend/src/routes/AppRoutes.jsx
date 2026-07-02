import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import MainLayout from '../components/common/MainLayout/MainLayout'
import Login from '../pages/Login/Login'
import Dashboard from '../pages/Dashboard/Dashboard'
import Ventas from '../pages/Ventas/Ventas'
import Productos from '../pages/Productos/Productos'
import Inventario from '../pages/Inventario/Inventario'
import CorteCaja from '../pages/CorteCaja/CorteCaja'
import Reportes from '../pages/Reportes/Reportes'

// Definición central de rutas de la aplicación (TF0.5)
const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<Navigate to="/dashboard" replace />} />

    {/* Rutas protegidas envueltas en el layout principal */}
    <Route path="/dashboard" element={
      <ProtectedRoute>
        <MainLayout><Dashboard /></MainLayout>
      </ProtectedRoute>
    } />
    <Route path="/ventas" element={
      <ProtectedRoute>
        <MainLayout><Ventas /></MainLayout>
      </ProtectedRoute>
    } />
    <Route path="/corte-caja" element={
      <ProtectedRoute>
        <MainLayout><CorteCaja /></MainLayout>
      </ProtectedRoute>
    } />
    <Route path="/productos" element={
      <ProtectedRoute rolesPermitidos={['administrador']}>
        <MainLayout><Productos /></MainLayout>
      </ProtectedRoute>
    } />
    <Route path="/inventario" element={
      <ProtectedRoute rolesPermitidos={['administrador']}>
        <MainLayout><Inventario /></MainLayout>
      </ProtectedRoute>
    } />
    <Route path="/reportes" element={
      <ProtectedRoute rolesPermitidos={['administrador']}>
        <MainLayout><Reportes /></MainLayout>
      </ProtectedRoute>
    } />

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
)

export default AppRoutes
