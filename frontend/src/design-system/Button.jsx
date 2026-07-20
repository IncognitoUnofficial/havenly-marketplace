import { useState } from 'react'

const SIZES = {
  sm: { padding: '8px 14px', fontSize: 'var(--text-body-s)', gap: '6px' },
  md: { padding: '11px 20px', fontSize: 'var(--text-body-m)', gap: '8px' },
  lg: { padding: '14px 26px', fontSize: 'var(--text-body-l)', gap: '8px' },
}

const VARIANTS = {
  primary: { background: 'var(--btn-primary-bg)', color: 'var(--btn-primary-text)', border: '1px solid transparent' },
  accent: { background: 'var(--btn-accent-bg)', color: 'var(--btn-accent-text)', border: '1px solid transparent' },
  secondary: { background: 'var(--surface-raised)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' },
  ghost: { background: 'transparent', color: 'var(--text-primary)', border: '1px solid transparent' },
}

const HOVER_BG = {
  primary: 'var(--btn-primary-bg-hover)',
  accent: 'var(--btn-accent-bg-hover)',
  secondary: 'var(--fog-400)',
  ghost: 'var(--fog-400)',
}

export function Button({ variant = 'primary', size = 'md', disabled = false, iconLeft, iconRight, children, onClick, type = 'button' }) {
  const [hover, setHover] = useState(false)
  const [active, setActive] = useState(false)
  const v = VARIANTS[variant]
  const s = SIZES[size]

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false) }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: s.gap,
        fontFamily: 'var(--font-body)',
        fontWeight: 600,
        fontSize: s.fontSize,
        padding: s.padding,
        borderRadius: 'var(--radius-pill)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'background var(--duration-base) var(--ease-standard), transform var(--duration-fast) var(--ease-standard), box-shadow var(--duration-base)',
        transform: active && !disabled ? 'scale(.98)' : 'scale(1)',
        boxShadow: hover && !disabled && (variant === 'primary' || variant === 'accent') ? 'var(--shadow-s)' : 'none',
        ...v,
        background: hover && !disabled ? HOVER_BG[variant] : v.background,
        boxSizing: 'border-box',
      }}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  )
}
