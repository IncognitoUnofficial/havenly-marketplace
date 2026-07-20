import { HavenlyLogo } from './HavenlyLogo'

const COLS = [
  { h: 'Support', items: ['Help center', 'Safety information', 'Cancellation options', 'Report a concern'] },
  { h: 'Hosting', items: ['List your place', 'Host resources', 'Community forum', 'Hosting responsibly'] },
  { h: 'Havenly', items: ['About us', 'Newsroom', 'Careers', 'How Havenly works'] },
]

export function Footer({ mobile }) {
  return (
    <footer style={{ background: 'var(--surface-brand)', color: 'var(--text-on-brand)', padding: mobile ? '40px 20px 28px' : '64px 40px 40px', fontFamily: 'var(--font-body)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.4fr repeat(3, 1fr)', gap: mobile ? 32 : 40 }}>
        <div>
          <HavenlyLogo variant="reversed" height={28} />
          <p style={{ marginTop: 16, maxWidth: 300, color: 'var(--forest-200)', fontSize: 'var(--text-body-s)', lineHeight: 'var(--leading-body)' }}>
            A place that feels like staying, not just visiting. Furnished homes and rooms for every kind of stay.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.h}>
            <div style={{ fontSize: 'var(--text-label)', fontWeight: 700, letterSpacing: 'var(--tracking-label)', textTransform: 'uppercase', color: 'var(--ochre-300)', marginBottom: 14 }}>{c.h}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {c.items.map((i) => (
                <a key={i} href="#" onClick={(e) => e.preventDefault()} style={{ color: 'var(--forest-200)', fontSize: 'var(--text-body-s)', textDecoration: 'none' }}>
                  {i}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ maxWidth: 1200, margin: '0 auto', marginTop: 40, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,.12)', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', color: 'var(--forest-200)', fontSize: 'var(--text-caption)' }}>
        <span>© 2026 Havenly, Inc. · Privacy · Terms · Sitemap</span>
        <span>English (US) · $ USD</span>
      </div>
    </footer>
  )
}
