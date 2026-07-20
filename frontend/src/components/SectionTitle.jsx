export function SectionTitle({ children, sub, mobile }) {
  return (
    <div style={{ marginBottom: sub ? 6 : 18 }}>
      <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-heading-l)' : 'var(--text-display-s)', color: 'var(--text-primary)', lineHeight: 'var(--leading-heading)' }}>
        {children}
      </h2>
      {sub && <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>{sub}</p>}
    </div>
  )
}
