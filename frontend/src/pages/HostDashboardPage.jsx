import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HostHeader } from '../components/HostHeader'
import { Icon } from '../components/Icon'
import { Photo } from '../components/Photo'
import { Avatar } from '../components/Avatar'
import { Stars } from '../components/Stars'
import { Button, Badge, Switch } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { listingsApi } from '../api/listings'
import { bookingsApi } from '../api/bookings'
import { money, formatDateRange } from '../utils/format'

function StatCard({ icon, label, value, mobile }) {
  return (
    <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: mobile ? 16 : 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', fontWeight: 600 }}><Icon name={icon} size={16} color="var(--forest-600)" />{label}</div>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-heading-xl)' : 'var(--text-display-s)', color: 'var(--text-primary)', lineHeight: 1 }}>{value}</span>
    </div>
  )
}

function RequestCard({ r, onAccept, onDecline }) {
  const [busy, setBusy] = useState(false)
  const act = async (fn) => { setBusy(true); await fn(r.id); setBusy(false) }
  return (
    <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 18 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <Avatar name={r.guest_name} tone="fog" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{r.guest_name}</span>
            <Badge tone={r.stay_type === 'long' ? 'brand' : 'neutral'}>{r.stay_type === 'long' ? 'Long stay' : 'Short stay'}</Badge>
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>
            {r.listing.title} · {r.stay_type === 'long' ? `${r.start_date} · ${r.duration_months} months` : formatDateRange(r.start_date, r.end_date)} · <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{money(r.total)}</strong>
          </div>
          {r.message_to_host && <p style={{ margin: '10px 0 0', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', lineHeight: 1.5, fontStyle: 'italic' }}>"{r.message_to_host}"</p>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, alignItems: 'center' }}>
        <Button variant="primary" size="sm" disabled={busy} onClick={() => act(onAccept)}>Accept</Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => act(onDecline)}>Decline</Button>
        <span style={{ marginLeft: 'auto', fontSize: 'var(--text-caption)', color: 'var(--text-muted)' }}>Respond within 24 hours</span>
      </div>
    </div>
  )
}

function HostListingRow({ l, onEdit, onToggleLive }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
      <div style={{ width: 64, height: 48, borderRadius: 'var(--radius-m)', overflow: 'hidden', flexShrink: 0 }}><Photo compact tone={l.id % 6} label="" /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.title}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-caption)', marginTop: 2 }}>{l.status === 'live' ? 'Live' : 'Hidden from search'} · {money(l.nightly_price || l.monthly_price)}{l.nightly_price ? '/night' : '/month'}</div>
      </div>
      <Switch checked={l.status === 'live'} onChange={() => onToggleLive(l)} />
      <button onClick={() => onEdit(l)} aria-label={`Edit ${l.title}`} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 6, display: 'flex' }}><Icon name="pencil" size={16} color="var(--text-secondary)" /></button>
    </div>
  )
}

export function HostDashboardPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const [listings, setListings] = useState([])
  const [bookings, setBookings] = useState([])
  const [stats, setStats] = useState(null)

  const load = () => {
    listingsApi.hostListings().then((data) => setListings(data.results ?? data))
    bookingsApi.hostBookings().then((data) => setBookings(data.results ?? data))
    bookingsApi.hostStats().then(setStats)
  }
  useEffect(load, [])

  const requests = bookings.filter((b) => b.status === 'pending')
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = bookings
    .filter((b) => ['accepted', 'confirmed'].includes(b.status) && b.end_date >= today)
    .sort((a, b) => a.start_date.localeCompare(b.start_date))

  const toggleLive = async (listing) => {
    const next = listing.status === 'live' ? 'paused' : 'live'
    await listingsApi.update(listing.id, { status: next })
    setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, status: next } : l)))
  }

  const accept = async (id) => { await bookingsApi.accept(id); load() }
  const decline = async (id) => { await bookingsApi.decline(id); load() }

  if (!stats) return null

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <HostHeader mobile={mobile} active="Today" />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '26px 20px 64px' : '40px 32px 88px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-display-s)' : 'var(--text-display-m)', color: 'var(--text-primary)' }}>Your hosting</h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>Here's how your places are doing.</p>
          </div>
          <Button variant="accent" size="md" iconLeft={<Icon name="plus" size={17} color="currentColor" />} onClick={() => navigate('/host/listings/new')}>New listing</Button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: mobile ? 12 : 18, marginBottom: 34 }}>
          <StatCard mobile={mobile} icon="wallet" label={`Earned this month`} value={money(stats.earned_this_month)} />
          <StatCard mobile={mobile} icon="calendar" label="Occupancy" value={`${stats.occupancy_pct}%`} />
          <StatCard mobile={mobile} icon="star" label="Rating" value={stats.rating ?? '—'} />
          <StatCard mobile={mobile} icon="users" label="Upcoming stays" value={stats.upcoming_count} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1.15fr 0.85fr', gap: mobile ? 28 : 32, alignItems: 'start' }}>
          <div>
            <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>
              Booking requests {requests.length > 0 && <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-s)', fontWeight: 600, color: 'var(--ochre-600)' }}>· {requests.length} waiting</span>}
            </h2>
            {requests.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)' }}>No pending requests.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {requests.map((r) => <RequestCard key={r.id} r={{ ...r, guest_name: r.guest?.name || 'Guest' }} onAccept={accept} onDecline={decline} />)}
              </div>
            )}
            <h2 style={{ margin: '32px 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>Upcoming stays</h2>
            {upcoming.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)' }}>Nothing on the calendar yet.</p>
            ) : (
              <div>
                {upcoming.map((u) => (
                  <div key={u.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '13px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <Avatar name={u.guest?.name || 'Guest'} size={34} tone="fog" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{u.guest?.name} <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>· {u.listing.title}</span></div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 1 }}>{u.stay_type === 'long' ? `${u.start_date} · ${u.duration_months} months` : formatDateRange(u.start_date, u.end_date)}</div>
                    </div>
                    <span style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{u.status === 'confirmed' ? 'Confirmed' : 'Accepted'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 20 }}>
              <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>Your listings</h3>
              {listings.length === 0 && <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)' }}>You haven't listed a place yet.</p>}
              {listings.map((l) => <HostListingRow key={l.id} l={l} onEdit={(listing) => navigate(`/host/listings/${listing.id}/edit`)} onToggleLive={toggleLive} />)}
              <div style={{ marginTop: 14 }}><Button variant="ghost" size="sm" iconLeft={<Icon name="plus" size={15} color="currentColor" />} onClick={() => navigate('/host/listings/new')}>Add another place</Button></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
