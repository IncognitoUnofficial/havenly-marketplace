import { useState } from 'react'

export function Select({ label, value, onChange, options = [], disabled = false, name }) {
  const [focused, setFocused] = useState(false)
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-body)', width: '100%' }}>
      {label && <span style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>}
      <select
        name={name}
        value={value}
        disabled={disabled}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          font: 'inherit',
          fontSize: 'var(--text-body-m)',
          color: 'var(--text-primary)',
          padding: '11px 14px',
          borderRadius: 'var(--radius-m)',
          border: `1px solid ${focused ? 'var(--border-focus)' : 'var(--border-default)'}`,
          background: disabled ? 'var(--surface-sunken)' : 'var(--surface-raised)',
          boxShadow: focused ? 'var(--focus-ring)' : 'none',
          outline: 'none',
          appearance: 'none',
          boxSizing: 'border-box',
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
