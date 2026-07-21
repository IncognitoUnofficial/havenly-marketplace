import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { Photo } from '../components/Photo'
import { Icon } from '../components/Icon'
import { SectionTitle } from '../components/SectionTitle'
import { TextArea } from '../components/TextArea'
import { Button, Badge } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { bookingsApi } from '../api/bookings'
import { reviewsApi } from '../api/reviews'
import { money, formatDateRange } from '../utils/format'

const STATUS_TONE = {
  pending: 'warning',
  accepted: 'brand',
  confirmed: 'brand',
  completed: 'success',
  declined: 'error',
  cancelled: 'neutral',
  expired: 'neutral',
}
const STATUS_LABEL = {
  pending: 'Awaiting host response',
  accepted: 'Accepted',
  confirmed: 'Confirmed',
  completed: 'Completed',
  declined: 'Declined',
  cancelled: 'Cancelled',
  expired: 'Expired',
}

function StarPicker({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2, display: 'flex' }}
        >
          <Icon name="star" size={24} fill={n <= value ? 'fill' : 'none'} color="var(--ochre-500)" />
        </button>
      ))}
    </div>
  )
}

function ReviewForm({ booking, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    setSubmitting(true)
    try {
      await reviewsApi.create({ booking_id: booking.id, rating, text })
      onSubmitted()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontWeight: 600, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)' }}>Leave a review</div>
      <StarPicker value={rating} onChange={setRating} />
      <TextArea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="How was your stay?" />
      <div><Button variant="primary" size="sm" disabled={submitting} onClick={submit}>{submitting ? 'Posting…' : 'Post review'}</Button></div>
    </div>
  )
}

function TripCard({ booking, onOpenListing, onReviewed }) {
  const { listing } = booking
  const long = booking.stay_type === 'long'
  const [reviewing, setReviewing] = useState(false)
  const [justReviewed, setJustReviewed] = useState(false)

  return (
    <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 18 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        <div onClick={() => onOpenListing(listing.id)} style={{ width: 96, height: 76, borderRadius: 'var(--radius-m)', overflow: 'hidden', flexShrink: 0, cursor: 'pointer' }}>
          <Photo compact tone={listing.id % 6} label={listing.title} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span onClick={() => onOpenListing(listing.id)} style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)', cursor: 'pointer' }}>{listing.title}</span>
            <Badge tone={STATUS_TONE[booking.status] || 'neutral'}>{STATUS_LABEL[booking.status] || booking.status}</Badge>
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>{listing.city}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 6 }}>
            {long ? `Move in ${booking.start_date} · ${booking.duration_months} months` : formatDateRange(booking.start_date, booking.end_date)} · <strong style={{ color: 'var(--text-primary)' }}>{money(booking.total)}</strong>
          </div>
        </div>
      </div>

      {booking.status === 'completed' && (
        booking.has_review || justReviewed ? (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', color: 'var(--feedback-success)', fontSize: 'var(--text-body-s)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="check" size={15} color="currentColor" />You reviewed this stay.
          </div>
        ) : reviewing ? (
          <ReviewForm booking={booking} onSubmitted={() => { setJustReviewed(true); setReviewing(false); onReviewed() }} />
        ) : (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <Button variant="secondary" size="sm" onClick={() => setReviewing(true)}>Leave a review</Button>
          </div>
        )
      )}
    </div>
  )
}

export function TripsPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState(null)

  const load = () => bookingsApi.list().then((data) => setBookings(data.results ?? data))
  useEffect(() => { load() }, [])

  if (!bookings) return null

  const openListing = (id) => navigate(`/listings/${id}`)
  const today = new Date().toISOString().slice(0, 10)

  const pending = bookings.filter((b) => b.status === 'pending')
  const upcoming = bookings.filter((b) => ['accepted', 'confirmed'].includes(b.status) && b.end_date >= today)
  const past = bookings.filter((b) => b.status === 'completed' || (['accepted', 'confirmed'].includes(b.status) && b.end_date < today))
  const other = bookings.filter((b) => ['declined', 'cancelled', 'expired'].includes(b.status))

  const Section = ({ title, items }) => items.length > 0 && (
    <div style={{ marginBottom: 34 }}>
      <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((b) => <TripCard key={b.id} booking={b} onOpenListing={openListing} onReviewed={load} />)}
      </div>
    </div>
  )

  const empty = bookings.length === 0

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)', display: 'flex', flexDirection: 'column' }}>
      <GlassNav mobile={mobile} />
      <div style={{ flex: 1, width: '100%', maxWidth: 860, margin: '0 auto', padding: mobile ? '28px 20px 56px' : '48px 40px 80px' }}>
        <SectionTitle mobile={mobile}>Your trips</SectionTitle>
        {empty ? (
          <div style={{ textAlign: 'center', padding: mobile ? '64px 12px' : '96px 0' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--surface-sunken)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Icon name="calendar" size={30} color="var(--text-muted)" />
            </div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>No trips yet</h3>
            <p style={{ margin: '10px auto 24px', maxWidth: 360, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>Once you book a stay, it'll show up here.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/browse')}>Browse stays</Button>
          </div>
        ) : (
          <>
            <Section title="Pending requests" items={pending} />
            <Section title="Upcoming stays" items={upcoming} />
            <Section title="Past stays" items={past} />
            <Section title="Other" items={other} />
          </>
        )}
      </div>
      <Footer mobile={mobile} />
    </div>
  )
}
