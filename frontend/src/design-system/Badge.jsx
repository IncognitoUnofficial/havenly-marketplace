import { useState } from 'react'

const TONES = {
  neutral: { background: 'var(--fog-400)', color: 'var(--text-secondary)' },
  brand: { background: 'var(--forest-100)', color: 'var(--forest-700)' },
  accent: { background: 'var(--ochre-100)', color: 'var(--ochre-700)' },
  success: { background: 'var(--feedback-success-bg)', color: 'var(--feedback-success)' },
  warning: { background: 'var(--feedback-warning-bg)', color: 'var(--feedback-warning)' },
  error: { background: 'var(--feedback-error-bg)', color: 'var(--feedback-error)' },
}

export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontFamily: 'var(--font-body)',
        fontWeight: 700,
        fontSize: 'var(--text-caption)',
        letterSpacing: 'var(--tracking-label)',
        textTransform: 'uppercase',
        padding: '4px 10px',
        borderRadius: 'var(--radius-pill)',
        ...TONES[tone],
      }}
    >
      {children}
    </span>
  )
}

export function Tag({ selected = false, children, onClick }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        fontFamily: 'var(--font-body)',
        fontWeight: 500,
        fontSize: 'var(--text-body-s)',
        padding: '8px 16px',
        borderRadius: 'var(--radius-pill)',
        cursor: 'pointer',
        border: selected ? '1px solid var(--forest-600)' : '1px solid var(--border-default)',
        background: selected ? 'var(--forest-100)' : hover ? 'var(--fog-400)' : 'var(--surface-raised)',
        color: selected ? 'var(--forest-700)' : 'var(--text-primary)',
        transition: 'all var(--duration-fast) var(--ease-standard)',
      }}
    >
      {children}
    </button>
  )
}
