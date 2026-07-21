import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { Photo } from '../components/Photo'
import { Stars } from '../components/Stars'
import { Icon } from '../components/Icon'
import { TextArea } from '../components/TextArea'
import { Button, Badge, Input } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { listingsApi } from '../api/listings'
import { bookingsApi } from '../api/bookings'
import { ApiError } from '../api/client'
import { money, nightsBetween, formatDateRange } from '../utils/format'

function BkRow({ label, value }) {
  return (
    <div>
      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{label}</div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>{value}</div>
    </div>
  )
}

function BkConfirmed({ booking, mobile }) {
  const navigate = useNavigate()
  const long = booking.stay_type === 'long'
  const listing = booking.listing
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: mobile ? '48px 20px 80px' : '72px 32px 96px', textAlign: 'center' }}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--forest-100)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
        <Icon name="check" size={34} stroke={2.2} color="var(--forest-600)" />
      </div>
      <div style={{ marginBottom: 14 }}><Badge tone="brand">{booking.status === 'pending' ? 'Request sent' : 'Booking confirmed'}</Badge></div>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-display-s)' : 'var(--text-display-m)', color: 'var(--text-primary)' }}>You're all set.</h1>
      <p style={{ margin: '14px auto 0', maxWidth: 400, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>
        {booking.status === 'pending'
          ? `We sent your request to ${listing.host.name}. Most hosts reply within a day — we'll email you the moment they do.`
          : `Your stay at ${listing.title.toLowerCase()} is booked. A confirmation with check-in details is on its way.`}
      </p>
      <div style={{ margin: '28px auto 0', maxWidth: 420, textAlign: 'left', background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <BkRow label={long ? 'Move in' : 'Dates'} value={long ? `${booking.start_date} · ${booking.duration_months} months` : formatDateRange(booking.start_date, booking.end_date)} />
        <BkRow label="Where" value={`${listing.title} · ${listing.city}`} />
        <BkRow label="Host" value={listing.host.name} />
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
        <Button variant="primary" size="md" onClick={() => navigate('/trips')}>View my trips</Button>
        <Button variant="ghost" size="md" onClick={() => navigate('/browse')}>Keep browsing</Button>
      </div>
    </div>
  )
}

export function BookingPage() {
  const { listingId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const mobile = useIsMobile()
  const draft = location.state || {}

  const [listing, setListing] = useState(null)
  const [guestsCount, setGuestsCount] = useState(2)
  const [message, setMessage] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', zip: '', name: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState(null)

  useEffect(() => {
    listingsApi.retrieve(listingId).then(setListing)
  }, [listingId])

  if (!draft.stayMode || (!draft.start)) {
    return (
      <div style={{ padding: 60, textAlign: 'center' }}>
        <p>Pick dates on the listing page first.</p>
        <Button variant="primary" onClick={() => navigate(`/listings/${listingId}`)}>Back to listing</Button>
      </div>
    )
  }

  if (!listing) return null

  const long = draft.stayMode === 'long'
  const willBeInstant = !long && listing.instant_book
  const nights = !long ? nightsBetween(draft.start, draft.end) : 0
  const rate = long ? listing.monthly_price * (100 - (listing.monthly_discount_pct || 0)) / 100 : listing.nightly_price
  const base = long ? rate * draft.durationMonths : rate * nights
  const cleaning = long ? 0 : Number(listing.cleaning_fee || 0)
  const service = Math.round(base * 0.09 * 100) / 100
  const total = base + cleaning + service

  const cardValid = card.number.trim().length >= 12 && card.expiry.trim() && card.cvc.trim().length >= 3 && card.name.trim()

  const handleConfirm = async () => {
    if (!cardValid) { setError('Enter a valid card number, expiry, CVC, and name.'); return }
    setSubmitting(true)
    setError('')
    try {
      const payload = {
        listing_id: listing.id,
        stay_type: draft.stayMode,
        start_date: draft.start,
        guests_count: guestsCount,
        message_to_host: message,
      }
      if (long) payload.duration_months = draft.durationMonths
      else payload.end_date = draft.end

      const created = await bookingsApi.create(payload)
      if (created.status === 'confirmed') {
        await bookingsApi.pay(created.id, 'paid')
        created.payment_status = 'paid'
      }
      setBooking(created)
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setError("Those dates were just booked by someone else. Go back and pick different dates.")
      } else {
        setError(e.message || 'Something went wrong.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (booking) {
    return (
      <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
        <GlassNav mobile={mobile} />
        <BkConfirmed booking={booking} mobile={mobile} />
        <Footer mobile={mobile} />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <GlassNav mobile={mobile} />
      <div style={{ maxWidth: 1020, margin: '0 auto', padding: mobile ? '14px 16px 56px' : '26px 32px 72px' }}>
        <div onClick={() => navigate(`/listings/${listing.id}`)} style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', fontWeight: 600, marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Icon name="arrowLeft" size={16} color="var(--text-secondary)" /> Back to listing
        </div>
        <h1 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-display-s)' : 'var(--text-display-m)', color: 'var(--text-primary)' }}>
          {willBeInstant ? 'Confirm and pay' : 'Request this stay'}
        </h1>
        <p style={{ margin: '0 0 30px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>
          {willBeInstant ? 'One last look before your stay is booked.' : `${listing.host.name} reviews every request personally. You won't be charged yet.`}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.15fr 0.85fr', gap: mobile ? 28 : 48, alignItems: 'start' }}>
          <div>
            <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>Your stay</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <BkRow label={long ? 'Move in' : 'Dates'} value={long ? `${draft.start} · staying ${draft.durationMonths} months` : `${formatDateRange(draft.start, draft.end)} · ${nights} nights`} />
              <Input label="Guests" type="number" value={guestsCount} onChange={(e) => setGuestsCount(Number(e.target.value))} />
            </div>
            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '22px 0' }} />
            <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>Payment</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Card number" placeholder="1234 5678 9012 3456" value={card.number} onChange={(e) => setCard((c) => ({ ...c, number: e.target.value }))} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <Input label="Expiry" placeholder="MM / YY" value={card.expiry} onChange={(e) => setCard((c) => ({ ...c, expiry: e.target.value }))} />
                <Input label="CVC" placeholder="123" value={card.cvc} onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value }))} />
                <Input label="ZIP" placeholder="97205" value={card.zip} onChange={(e) => setCard((c) => ({ ...c, zip: e.target.value }))} />
              </div>
              <Input label="Name on card" placeholder="Full name" value={card.name} onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))} />
            </div>
            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '22px 0' }} />
            <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>Say hello to {listing.host.name}</h2>
            <TextArea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={long ? "Tell them a little about yourself and why you're moving." : 'Share what brings you to town, or ask anything about the place.'} helpText="Optional, but hosts love a note." />
            {error && <p style={{ color: 'var(--feedback-error)', fontSize: 'var(--text-body-s)', marginTop: 16 }}>{error}</p>}
            <div style={{ marginTop: 30 }}>
              <Button variant={willBeInstant ? 'primary' : 'accent'} size="lg" disabled={submitting} onClick={handleConfirm}>
                {submitting ? 'Sending…' : willBeInstant ? 'Confirm and pay' : 'Send request'}
              </Button>
              <p style={{ margin: '12px 0 0', fontSize: 'var(--text-caption)', color: 'var(--text-muted)' }}>By continuing, you agree to Havenly's terms and the host's house rules.</p>
            </div>
          </div>
          <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 20, position: mobile ? 'static' : 'sticky', top: 82 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 96, height: 76, borderRadius: 'var(--radius-m)', overflow: 'hidden', flexShrink: 0 }}><Photo compact tone={listing.id % 6} label={listing.title} /></div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{listing.title}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', margin: '2px 0 6px' }}>{listing.city}</div>
                <Stars value={listing.rating} />
              </div>
            </div>
            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '22px 0' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}><span>{long ? `${money(rate)} × ${draft.durationMonths} months` : `${money(rate)} × ${nights} nights`}</span><span style={{ color: 'var(--text-primary)' }}>{money(base)}</span></div>
              {cleaning > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}><span>Cleaning fee</span><span style={{ color: 'var(--text-primary)' }}>{money(cleaning)}</span></div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}><span>Havenly service fee</span><span style={{ color: 'var(--text-primary)' }}>{money(service)}</span></div>
              <div style={{ height: 1, background: 'var(--border-subtle)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 'var(--text-body-m)', color: 'var(--text-primary)' }}><span>{long ? 'Due at move-in' : 'Total (USD)'}</span><span>{money(total)}</span></div>
            </div>
          </div>
        </div>
      </div>
      <Footer mobile={mobile} />
    </div>
  )
}
