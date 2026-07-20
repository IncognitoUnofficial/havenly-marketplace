import { useState } from 'react'

export function TextArea({ label, placeholder, rows = 4, helpText, value, onChange, name }) {
  const [focused, setFocused] = useState(false)
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-body)', width: '100%' }}>
      {label && <span style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>}
      <textarea
        rows={rows}
        name={name}
        placeholder={placeholder}
        value={value}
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
          background: 'var(--surface-raised)',
          boxShadow: focused ? 'var(--focus-ring)' : 'none',
          outline: 'none',
          resize: 'vertical',
          boxSizing: 'border-box',
        }}
      />
      {helpText && <span style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)' }}>{helpText}</span>}
    </label>
  )
}
