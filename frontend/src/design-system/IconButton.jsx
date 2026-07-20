import { useState } from 'react'

const DIMS = { sm: 32, md: 40, lg: 48 }
const VARIANTS = {
  ghost: { background: 'transparent', color: 'var(--text-primary)' },
  filled: { background: 'var(--surface-sunken)', color: 'var(--text-primary)' },
  brand: { background: 'var(--surface-brand)', color: 'var(--text-on-brand)' },
}

export function IconButton({ icon, size = 'md', variant = 'ghost', label, onClick, disabled = false }) {
  const [hover, setHover] = useState(false)
  const d = DIMS[size]
  const v = VARIANTS[variant]

  return (
    <button
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: d,
        height: d,
        borderRadius: 'var(--radius-pill)',
        border: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'background var(--duration-base) var(--ease-standard)',
        ...v,
        background: hover && !disabled ? (variant === 'brand' ? 'var(--btn-primary-bg-hover)' : 'var(--fog-400)') : v.background,
      }}
    >
      {icon}
    </button>
  )
}
