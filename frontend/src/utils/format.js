export function money(n) {
  const num = typeof n === 'string' ? parseFloat(n) : n
  if (num == null || Number.isNaN(num)) return '$0'
  return '$' + num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

export function formatDateRange(startISO, endISO) {
  const opts = { month: 'short', day: 'numeric' }
  const start = new Date(startISO + 'T00:00:00')
  const end = new Date(endISO + 'T00:00:00')
  return `${start.toLocaleDateString(undefined, opts)} – ${end.toLocaleDateString(undefined, opts)}`
}

export function nightsBetween(startISO, endISO) {
  const start = new Date(startISO + 'T00:00:00')
  const end = new Date(endISO + 'T00:00:00')
  return Math.round((end - start) / 86400000)
}
