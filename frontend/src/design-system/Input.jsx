import { useState } from 'react'

export function Input({ label, placeholder, value, onChange, type = 'text', error, helpText, disabled = false, name }) {
  const [focused, setFocused] = useState(false)
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-body)', width: '100%' }}>
      {label && <span style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>}
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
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
          border: `1px solid ${error ? 'var(--feedback-error)' : focused ? 'var(--border-focus)' : 'var(--border-default)'}`,
          background: disabled ? 'var(--surface-sunken)' : 'var(--surface-raised)',
          boxShadow: focused ? 'var(--focus-ring)' : 'none',
          outline: 'none',
          transition: 'box-shadow var(--duration-fast), border-color var(--duration-fast)',
          boxSizing: 'border-box',
        }}
      />
      {(error || helpText) && (
        <span style={{ fontSize: 'var(--text-caption)', color: error ? 'var(--feedback-error)' : 'var(--text-muted)' }}>
          {error || helpText}
        </span>
      )}
    </label>
  )
}
