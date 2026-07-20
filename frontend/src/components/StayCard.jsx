import { Badge, ListingCard } from '../design-system'
import { Photo } from './Photo'
import { Stars } from './Stars'
import { money } from '../utils/format'

function listingLocation(l) {
  return [l.city, l.region].filter(Boolean).join(', ')
}

export function StayCard({ l, stayMode, onOpen, saved, onToggleSave }) {
  const long = stayMode === 'long'
  const price = long ? money(l.monthly_price) : money(l.nightly_price)
  const unit = long ? 'month' : 'night'
  const badge = l.instant_book
    ? <Badge tone="brand">Instant book</Badge>
    : <Badge tone={long ? 'brand' : 'neutral'}>{long ? 'Long stays' : 'Short stays'}</Badge>
  const photoTone = l.id ? l.id % 6 : 0
  const cover = l.photos?.find((p) => p.is_cover) || l.photos?.[0]

  return (
    <div onClick={() => onOpen && onOpen(l)}>
      <ListingCard
        image={cover?.image}
        title={l.title}
        location={listingLocation(l)}
        price={price}
        priceUnit={unit}
        rating={l.rating}
        badge={badge}
        photoTone={photoTone}
        saved={saved}
        onToggleSave={onToggleSave}
      />
    </div>
  )
}

export function StayCardWide({ l, stayMode = 'short', onOpen, right, footer }) {
  const long = stayMode === 'long'
  const photoTone = l.id ? l.id % 6 : 0
  return (
    <div
      onClick={() => onOpen && onOpen(l)}
      style={{
        display: 'flex',
        gap: 14,
        cursor: onOpen ? 'pointer' : 'default',
        background: 'var(--surface-raised)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-card)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-s)',
      }}
    >
      <div style={{ width: 132, flexShrink: 0 }}><Photo compact tone={photoTone} label={l.title} /></div>
      <div style={{ padding: '12px 14px 12px 0', flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{l.title}</span>
          {right || <Stars value={l.rating} />}
        </div>
        <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>{listingLocation(l)}</div>
        {footer || (
          <>
            <div style={{ marginTop: 8 }}><Badge tone={long ? 'brand' : 'neutral'}>{long ? 'Long stays' : 'Short stays'}</Badge></div>
            <div style={{ marginTop: 10, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)' }}>
              <strong style={{ fontWeight: 700 }}>{long ? money(l.monthly_price) : money(l.nightly_price)}</strong> / {long ? 'month' : 'night'}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
