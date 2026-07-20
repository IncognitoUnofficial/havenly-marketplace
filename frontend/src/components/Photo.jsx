import { Icon } from './Icon'

const PHOTO_TINTS = [
  'linear-gradient(135deg,rgba(201,150,62,.20),rgba(125,156,143,.14))',
  'linear-gradient(135deg,rgba(125,156,143,.20),rgba(47,88,71,.14))',
  'linear-gradient(135deg,rgba(214,172,102,.22),rgba(201,150,62,.12))',
  'linear-gradient(135deg,rgba(183,201,192,.20),rgba(125,156,143,.16))',
  'linear-gradient(135deg,rgba(201,150,62,.16),rgba(74,117,101,.16))',
  'linear-gradient(135deg,rgba(221,230,225,.22),rgba(167,188,176,.16))',
]

// Listings don't have real photos yet (upload is wired, but seed/demo data is
// unphotographed) — renders a labeled placeholder instead of a broken <img>.
export function Photo({ label, tone = 0, style, compact = false, eyebrow = 'Photo', image }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: image ? `url(${image}) center/cover no-repeat` : `${PHOTO_TINTS[tone % PHOTO_TINTS.length]}, var(--surface-sunken)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {!image && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? 4 : 8, padding: compact ? 10 : 18, textAlign: 'center', maxWidth: 260 }}>
          <Icon name="home" size={compact ? 20 : 30} stroke={1.3} color="var(--text-muted)" style={{ opacity: 0.5 }} />
          {!compact && (
            <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700, letterSpacing: 'var(--tracking-label)', textTransform: 'uppercase', color: 'var(--text-muted)', opacity: 0.85 }}>
              {eyebrow}
            </span>
          )}
          <span style={{ fontSize: compact ? '11px' : 'var(--text-body-s)', color: 'var(--text-muted)', lineHeight: 1.35 }}>{label}</span>
        </div>
      )}
    </div>
  )
}
