import { useEffect } from 'react'

// Notificación temporal de éxito o error (TF0.9)
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const styles = {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-yellow-500 text-white',
  }
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
  }

  return (
    <div className={`fixed top-4 right-4 z-[100] flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${styles[type]} animate-fade-in`}>
      <span className="font-bold text-lg">{icons[type]}</span>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-75 hover:opacity-100">✕</button>
    </div>
  )
}

// Hook para gestionar toasts
import { useState, useCallback } from 'react'

export const useToast = () => {
  const [toast, setToast] = useState(null)
  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), [])
  const hideToast = useCallback(() => setToast(null), [])
  return { toast, showToast, hideToast }
}

export default Toast
