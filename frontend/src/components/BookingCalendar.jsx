import { useMemo, useState } from 'react'
import { Icon } from './Icon'

function toISO(d) {
  return d.toISOString().slice(0, 10)
}

function buildBlockedSet(blockedRanges) {
  const set = new Set()
  for (const range of blockedRanges) {
    const d = new Date(range.start_date + 'T00:00:00')
    const end = new Date(range.end_date + 'T00:00:00')
    while (d < end) {
      set.add(toISO(d))
      d.setDate(d.getDate() + 1)
    }
  }
  return set
}

// Single-month calendar driven by real blocked ranges from the availability
// endpoint. Picking a range through a blocked day is still allowed (mirrors
// the original design) — the caller shows a conflict banner instead, since
// that's clearer than silently forbidding the click.
export function BookingCalendar({ blockedRanges = [], selected, onPick }) {
  const [monthOffset, setMonthOffset] = useState(0)
  const blockedSet = useMemo(() => buildBlockedSet(blockedRanges), [blockedRanges])

  const today = new Date()
  const monthDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDow = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const isoFor = (day) => toISO(new Date(year, month, day))
  const inRange = (day) => {
    if (!selected.start || !selected.end) return false
    const iso = isoFor(day)
    return iso > selected.start && iso < selected.end
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button onClick={() => setMonthOffset((m) => Math.max(0, m - 1))} disabled={monthOffset === 0} aria-label="Previous month" style={{ border: 'none', background: 'transparent', cursor: monthOffset === 0 ? 'default' : 'pointer', opacity: monthOffset === 0 ? 0.3 : 1, display: 'flex' }}>
          <Icon name="arrowLeft" size={16} color="var(--text-secondary)" />
        </button>
        <span style={{ fontWeight: 700, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)' }}>
          {monthDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </span>
        <button onClick={() => setMonthOffset((m) => m + 1)} aria-label="Next month" style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', transform: 'scaleX(-1)' }}>
          <Icon name="arrowLeft" size={16} color="var(--text-secondary)" />
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 6 }}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 'var(--text-caption)', fontWeight: 700, color: 'var(--text-muted)' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} />
          const iso = isoFor(day)
          const isPast = new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate())
          const isBlocked = blockedSet.has(iso)
          const isSel = selected.start === iso || selected.end === iso
          const range = inRange(day)
          return (
            <button
              key={i}
              disabled={isPast}
              onClick={() => onPick(iso)}
              style={{
                aspectRatio: '1',
                border: 'none',
                cursor: isPast ? 'not-allowed' : 'pointer',
                borderRadius: 'var(--radius-s)',
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-body-s)',
                fontWeight: isSel ? 700 : 500,
                background: isSel ? 'var(--forest-600)' : range ? 'var(--forest-100)' : 'transparent',
                color: isPast ? 'var(--text-muted)' : isSel ? 'var(--fog-100)' : isBlocked ? 'var(--feedback-error)' : range ? 'var(--forest-700)' : 'var(--text-primary)',
                textDecoration: isBlocked ? 'line-through' : 'none',
                opacity: isPast ? 0.4 : 1,
              }}
            >
              {day}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 'var(--text-caption)', color: 'var(--text-secondary)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--forest-600)' }} />Selected</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, border: '1px solid var(--border-default)', color: 'var(--feedback-error)', textDecoration: 'line-through' }}>·</span>Booked</span>
      </div>
    </div>
  )
}
