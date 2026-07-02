// Formatea una fecha ISO a formato legible en español (RT-16)
export const formatDate = (isoString) => {
  if (!isoString) return '—'
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(isoString))
}
