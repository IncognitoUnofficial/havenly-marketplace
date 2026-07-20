export function Avatar({ name = '?', size = 38, tone = 'forest' }) {
  const bg = tone === 'ochre' ? 'var(--ochre-500)' : tone === 'fog' ? 'var(--surface-sunken)' : 'var(--forest-600)'
  const fg = tone === 'fog' ? 'var(--text-primary)' : tone === 'ochre' ? 'var(--ink-900)' : 'var(--fog-100)'
  const initial = (name || '?').trim()[0]?.toUpperCase() || '?'
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        color: fg,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-body)',
        fontWeight: 700,
        fontSize: size * 0.4,
        flexShrink: 0,
      }}
    >
      {initial}
    </span>
  )
}
