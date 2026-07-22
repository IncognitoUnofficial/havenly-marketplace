// The raised-surface card recipe used across the app. Renders a plain box by
// default; pass `title` (and optional `action`) to get the standard card header.
// `padding` and `style` override the defaults for one-off layouts.
export function Card({ title, action, padding = 22, as: Tag = 'section', style, children, ...rest }) {
  return (
    <Tag
      style={{
        background: 'var(--surface-raised)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-s)',
        padding,
        ...style,
      }}
      {...rest}
    >
      {title && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>{title}</h3>
          {action}
        </div>
      )}
      {children}
    </Tag>
  )
}
