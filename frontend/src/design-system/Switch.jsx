export function Switch({ checked, onChange, label, disabled = false }) {
  return (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        fontFamily: 'var(--font-body)',
        fontSize: 'var(--text-body-m)',
        color: 'var(--text-primary)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span
        onClick={disabled ? undefined : onChange}
        style={{
          width: 40,
          height: 24,
          borderRadius: 'var(--radius-pill)',
          padding: 2,
          boxSizing: 'border-box',
          background: checked ? 'var(--forest-600)' : 'var(--ink-200)',
          transition: 'background var(--duration-base) var(--ease-standard)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'var(--white)',
            boxShadow: 'var(--shadow-xs)',
            transition: 'all var(--duration-base) var(--ease-standard)',
          }}
        />
      </span>
      {label}
    </label>
  )
}
