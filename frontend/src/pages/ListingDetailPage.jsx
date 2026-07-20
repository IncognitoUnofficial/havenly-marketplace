import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { Photo } from '../components/Photo'
import { Icon } from '../components/Icon'
import { Stars } from '../components/Stars'
import { BookingCalendar } from '../components/BookingCalendar'
import { Button, Badge, Select } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../auth/AuthContext'
import { useFavorites } from '../auth/FavoritesContext'
import { listingsApi } from '../api/listings'
import { reviewsApi } from '../api/reviews'
import { conversationsApi } from '../api/conversations'
import { money, nightsBetween } from '../utils/format'

const AMENITY_ICON_FALLBACK = 'sparkle'

function BookingPanel({ mobile, listing, stayMode, setStayMode, selected, setSelected, durationMonths, setDurationMonths, blockedRanges, onReserve, onMessageHost }) {
  const long = stayMode === 'long'
  const willBeInstant = !long && listing.instant_book

  const conflict = useMemo(() => {
    if (!long) {
      if (!selected.start || !selected.end) return false
      return blockedRanges.some((r) => selected.start < r.end_date && selected.end > r.start_date)
    }
    return blockedRanges.some((r) => selected.start >= r.start_date && selected.start < r.end_date)
  }, [selected, blockedRanges, long])

  const nights = !long && selected.start && selected.end ? nightsBetween(selected.start, selected.end) : 0
  const rate = long ? listing.monthly_price : listing.nightly_price
  const discount = long ? (100 - (listing.monthly_discount_pct || 0)) / 100 : 1
  const effectiveRate = long ? Math.round(rate * discount * 100) / 100 : rate
  const base = long ? effectiveRate * durationMonths : effectiveRate * (nights || 0)
  const cleaning = long ? 0 : Number(listing.cleaning_fee || 0)
  const service = Math.round(base * 0.09 * 100) / 100
  const total = base + cleaning + service

  const canReserve = long ? Boolean(selected.start) && durationMonths >= (listing.min_months || 1) && !conflict
    : Boolean(selected.start && selected.end) && nights >= (listing.min_nights || 1) && !conflict

  const pick = (iso) => {
    if (long) {
      setSelected({ start: iso, end: null })
      return
    }
    if (!selected.start || (selected.start && selected.end)) {
      setSelected({ start: iso, end: null })
    } else if (iso > selected.start) {
      setSelected({ start: selected.start, end: iso })
    } else {
      setSelected({ start: iso, end: null })
    }
  }

  return (
    <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-m)', padding: mobile ? 18 : 22, position: mobile ? 'static' : 'sticky', top: 82 }}>
      {listing.supports_short && listing.supports_long && (
        <div style={{ display: 'inline-flex', gap: 3, padding: 3, borderRadius: 'var(--radius-pill)', background: 'var(--surface-sunken)', marginBottom: 16, width: '100%' }}>
          {[['short', 'By night'], ['long', 'By month']].map(([k, lbl]) => (
            <button key={k} onClick={() => { setStayMode(k); setSelected({ start: null, end: null }) }} style={{ flex: 1, border: 'none', cursor: 'pointer', padding: '8px 12px', borderRadius: 'var(--radius-pill)', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', background: stayMode === k ? 'var(--surface-raised)' : 'transparent', color: stayMode === k ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: stayMode === k ? 'var(--shadow-xs)' : 'none' }}>{lbl}</button>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
        <span style={{ fontSize: 'var(--text-heading-l)', fontWeight: 700, color: 'var(--text-primary)' }}>{money(rate)}</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>/ {long ? 'month' : 'night'}</span>
      </div>
      <div style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Stars value={listing.rating} /> · {listing.review_count} reviews · {long ? `Min. stay ${listing.min_months} month(s)` : `Min. stay ${listing.min_nights} night(s)`}
      </div>

      <BookingCalendar blockedRanges={blockedRanges} selected={selected} onPick={pick} />

      {long && selected.start && (
        <div style={{ marginTop: 14 }}>
          <Select label="How long" value={String(durationMonths)} onChange={(e) => setDurationMonths(Number(e.target.value))} options={[3, 6, 9, 12].map((n) => ({ value: String(n), label: `${n} months` }))} />
        </div>
      )}

      {conflict && (
        <div style={{ marginTop: 14, display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 'var(--radius-m)', background: 'var(--feedback-error-bg)', color: 'var(--feedback-error)', border: '1px solid rgba(164,69,58,.28)' }}>
          <Icon name="alert" size={18} color="var(--feedback-error)" style={{ flexShrink: 0, marginTop: 1 }} />
          <div style={{ fontSize: 'var(--text-body-s)', lineHeight: 1.45 }}>
            <strong style={{ fontWeight: 700 }}>That date range isn't available.</strong> Pick different dates or message the host about flexibility.
          </div>
        </div>
      )}

      {!conflict && (selected.start || false) && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>{long ? `${money(effectiveRate)} × ${durationMonths} months` : `${money(effectiveRate)} × ${nights} nights`}</span><span>{money(base)}</span></div>
          {cleaning > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Cleaning fee</span><span>{money(cleaning)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Havenly service fee</span><span>{money(service)}</span></div>
          <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 'var(--text-body-m)' }}><span>{long ? 'Due at move-in' : 'Total'}</span><span>{money(total)}</span></div>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        {conflict
          ? <Button variant="secondary" size="lg" onClick={onMessageHost}>Message the host</Button>
          : <Button variant={willBeInstant ? 'primary' : 'accent'} size="lg" disabled={!canReserve} onClick={() => onReserve({ stayMode, start: selected.start, end: selected.end, durationMonths })}>{willBeInstant ? 'Reserve' : 'Request to book'}</Button>}
      </div>
      <div style={{ textAlign: 'center', fontSize: 'var(--text-body-s)', color: 'var(--text-muted)', marginTop: 12 }}>{conflict ? 'Hosts usually reply within a day.' : willBeInstant ? "You won't be charged yet." : "The host usually replies within a day."}</div>
    </div>
  )
}

export function ListingDetailPage() {
  const { id } = useParams()
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isSaved, toggleSave } = useFavorites()

  const [listing, setListing] = useState(null)
  const [blockedRanges, setBlockedRanges] = useState([])
  const [reviews, setReviews] = useState([])
  const [stayMode, setStayMode] = useState('short')
  const [selected, setSelected] = useState({ start: null, end: null })
  const [durationMonths, setDurationMonths] = useState(3)

  useEffect(() => {
    listingsApi.retrieve(id).then((l) => {
      setListing(l)
      setStayMode(l.supports_short ? 'short' : 'long')
    })
    listingsApi.availability(id).then(setBlockedRanges)
    reviewsApi.list(id).then((data) => setReviews(data.results ?? data))
  }, [id])

  if (!listing) return null

  const isSelfHost = user && listing.host.id === user.id

  const handleReserve = ({ stayMode: mode, start, end, durationMonths: months }) => {
    if (!user) { navigate('/login'); return }
    navigate(`/book/${listing.id}`, { state: { stayMode: mode, start, end, durationMonths: months } })
  }

  const handleMessageHost = async () => {
    if (!user) { navigate('/login'); return }
    const conversation = await conversationsApi.createForListing(listing.id)
    navigate('/inbox', { state: { conversationId: conversation.id } })
  }

  const cover = listing.photos?.find((p) => p.is_cover) || listing.photos?.[0]
  const location = [listing.city, listing.region].filter(Boolean).join(', ')

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <GlassNav mobile={mobile} active="Explore" />
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: mobile ? '14px 16px 40px' : '22px 32px 56px' }}>
        <div onClick={() => navigate('/browse')} style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', fontWeight: 600, marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Icon name="arrowLeft" size={16} color="var(--text-secondary)" />Back to search
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-display-s)' : 'var(--text-display-m)', color: 'var(--text-primary)', lineHeight: 'var(--leading-heading)' }}>{listing.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)' }}>
              <Stars value={listing.rating} /><span>·</span><span>{listing.review_count} reviews</span><span>·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon name="pin" size={14} color="var(--text-secondary)" />{location}</span>
            </div>
          </div>
          {!mobile && (
            <Button variant="ghost" size="sm" iconLeft={<Icon name="heart" size={16} fill={isSaved(listing.id) ? 'fill' : 'none'} color={isSaved(listing.id) ? 'var(--ochre-500)' : 'var(--text-primary)'} />} onClick={() => (user ? toggleSave(listing.id) : navigate('/login'))}>
              {isSaved(listing.id) ? 'Saved' : 'Save'}
            </Button>
          )}
        </div>

        <div style={{ borderRadius: 'var(--radius-card)', overflow: 'hidden', marginBottom: 28, height: mobile ? 260 : 368 }}>
          <Photo tone={listing.id % 6} eyebrow="Main photo" label={listing.title} image={cover?.image} style={{ height: '100%' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.6fr 1fr', gap: mobile ? 28 : 48, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              {listing.instant_book && <Badge tone="brand">Instant book</Badge>}
              <Badge tone={listing.supports_long ? 'brand' : 'neutral'}>{listing.supports_long ? 'Long stays welcome' : 'Short stays'}</Badge>
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', paddingBottom: 20, borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="users" size={17} color="var(--text-secondary)" />Sleeps {listing.guests}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="bed" size={17} color="var(--text-secondary)" />{listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} beds`}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="bath" size={17} color="var(--text-secondary)" />{listing.bathrooms} bath</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '22px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--forest-100)', color: 'var(--forest-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-heading-m)', flexShrink: 0 }}>
                {listing.host.name[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Hosted by {listing.host.name}</div>
              </div>
              {!isSelfHost && <Button variant="secondary" size="sm" iconLeft={<Icon name="message" size={15} color="var(--text-primary)" />} onClick={handleMessageHost}>Message</Button>}
            </div>

            {listing.description && (
              <div style={{ padding: '24px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <p style={{ margin: 0, fontSize: 'var(--text-body-l)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-body)' }}>{listing.description}</p>
              </div>
            )}

            {listing.amenities.length > 0 && (
              <div style={{ padding: '24px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>What this place offers</h2>
                <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                  {listing.amenities.map((a) => (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>
                      <Icon name={a.icon_key || AMENITY_ICON_FALLBACK} size={20} color="var(--forest-600)" />{a.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ padding: '24px 0 0' }}>
              <h2 style={{ margin: '0 0 18px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="star" size={20} fill="fill" color="var(--ochre-500)" />{listing.rating ?? 'New'} · {listing.review_count} reviews
              </h2>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No reviews yet.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 22 }}>
                  {reviews.map((r) => (
                    <div key={r.id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--surface-sunken)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{r.author.name[0]}</div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-body-s)' }}>{r.author.name}</div>
                          <div style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)' }}>{new Date(r.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
                        </div>
                      </div>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            {isSelfHost ? (
              <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 20, textAlign: 'center', color: 'var(--text-secondary)' }}>
                This is your listing.
              </div>
            ) : (
              <BookingPanel
                mobile={mobile}
                listing={listing}
                stayMode={stayMode}
                setStayMode={setStayMode}
                selected={selected}
                setSelected={setSelected}
                durationMonths={durationMonths}
                setDurationMonths={setDurationMonths}
                blockedRanges={blockedRanges}
                onReserve={handleReserve}
                onMessageHost={handleMessageHost}
              />
            )}
          </div>
        </div>
      </div>
      <Footer mobile={mobile} />
    </div>
  )
}
