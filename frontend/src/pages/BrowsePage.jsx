import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Icon } from '../components/Icon'
import { Photo } from '../components/Photo'
import { StayCard, StayCardWide } from '../components/StayCard'
import { Button, Tag, Checkbox, IconButton } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useFavorites } from '../auth/FavoritesContext'
import { listingsApi } from '../api/listings'

const PROP_TYPES = [
  ['entire', 'Entire place'],
  ['private', 'Private room'],
  ['shared', 'Shared room'],
]

function FilterBar({ mobile, stayMode, setStayMode, view, setView, onOpenFilters, count, loading }) {
  const chip = (active, children, onClick, icon) => (
    <button onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 15px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', border: active ? '1px solid var(--forest-600)' : '1px solid var(--border-default)', background: active ? 'var(--forest-100)' : 'var(--surface-raised)', color: active ? 'var(--forest-700)' : 'var(--text-primary)' }}>
      {icon && <Icon name={icon} size={15} color={active ? 'var(--forest-600)' : 'var(--text-secondary)'} />}{children}
    </button>
  )
  return (
    <div style={{ position: 'sticky', top: mobile ? 46 : 58, zIndex: 30, background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', borderBottom: 'var(--glass-border)', boxShadow: 'var(--glass-shadow)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: mobile ? '10px 16px' : '12px 32px', display: 'flex', alignItems: 'center', gap: 10, overflowX: mobile ? 'auto' : 'visible' }}>
        <div style={{ display: 'inline-flex', gap: 3, padding: 3, borderRadius: 'var(--radius-pill)', background: 'var(--surface-sunken)', flexShrink: 0 }}>
          {[['short', 'A few nights'], ['long', 'A month+']].map(([k, lbl]) => (
            <button key={k} onClick={() => setStayMode(k)} style={{ border: 'none', cursor: 'pointer', padding: '7px 14px', borderRadius: 'var(--radius-pill)', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', whiteSpace: 'nowrap', background: stayMode === k ? 'var(--surface-raised)' : 'transparent', color: stayMode === k ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: stayMode === k ? 'var(--shadow-xs)' : 'none' }}>{lbl}</button>
          ))}
        </div>
        {chip(false, mobile ? 'Filters' : 'All filters', onOpenFilters, 'sliders')}
        <div style={{ flex: 1 }} />
        {!mobile && <span style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{loading ? 'Finding stays…' : `${count} places`}</span>}
        <div style={{ display: 'inline-flex', gap: 3, padding: 3, borderRadius: 'var(--radius-pill)', background: 'var(--surface-sunken)', flexShrink: 0 }}>
          {[['grid', 'grid'], ['map', 'map']].map(([k, ic]) => (
            <button key={k} onClick={() => setView(k)} aria-label={k} style={{ border: 'none', cursor: 'pointer', width: 36, height: 32, borderRadius: 'var(--radius-pill)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: view === k ? 'var(--surface-raised)' : 'transparent', boxShadow: view === k ? 'var(--shadow-xs)' : 'none' }}>
              <Icon name={ic} size={17} color={view === k ? 'var(--forest-600)' : 'var(--text-secondary)'} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function FilterDrawer({ mobile, stayMode, filters, setFilters, amenities, onClose, onApply }) {
  const long = stayMode === 'long'
  const toggleAmenity = (id) => setFilters((f) => ({
    ...f,
    amenities: f.amenities.includes(id) ? f.amenities.filter((a) => a !== id) : [...f.amenities, id],
  }))
  const togglePropertyType = (key) => setFilters((f) => ({
    ...f,
    property_type: f.property_type.includes(key) ? f.property_type.filter((t) => t !== key) : [...f.property_type, key],
  }))

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'flex', justifyContent: mobile ? 'stretch' : 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'var(--surface-overlay)' }} />
      <div style={{ position: 'relative', width: mobile ? '100%' : 420, height: '100%', background: 'var(--surface-raised)', boxShadow: 'var(--shadow-l)', display: 'flex', flexDirection: 'column', marginLeft: mobile ? 0 : 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>Filters</span>
          <IconButton icon={<Icon name="close" size={20} color="var(--text-primary)" />} label="Close" onClick={onClose} />
        </div>
        <div className="app-scroll" style={{ flex: 1, overflowY: 'auto', padding: 22, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div>
            <div style={{ fontSize: 'var(--text-body-s)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>{long ? 'Price per month' : 'Price per night'}</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input type="number" placeholder="Min" value={filters.price_min} onChange={(e) => setFilters((f) => ({ ...f, price_min: e.target.value }))} style={{ width: '100%', font: 'inherit', fontSize: 'var(--text-body-m)', padding: '10px 12px', borderRadius: 'var(--radius-m)', border: '1px solid var(--border-default)' }} />
              <input type="number" placeholder="Max" value={filters.price_max} onChange={(e) => setFilters((f) => ({ ...f, price_max: e.target.value }))} style={{ width: '100%', font: 'inherit', fontSize: 'var(--text-body-m)', padding: '10px 12px', borderRadius: 'var(--radius-m)', border: '1px solid var(--border-default)' }} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: 'var(--text-body-s)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>Property type</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PROP_TYPES.map(([key, label]) => (
                <Tag key={key} selected={filters.property_type.includes(key)} onClick={() => togglePropertyType(key)}>{label}</Tag>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 'var(--text-body-s)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>Amenities</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {amenities.map((a) => (
                <Checkbox key={a.id} label={a.name} checked={filters.amenities.includes(a.id)} onChange={() => toggleAmenity(a.id)} />
              ))}
            </div>
          </div>
          <Checkbox label="Instant book only" checked={filters.instant_book} onChange={() => setFilters((f) => ({ ...f, instant_book: !f.instant_book }))} />
        </div>
        <div style={{ display: 'flex', gap: 12, padding: 18, borderTop: '1px solid var(--border-subtle)' }}>
          <Button variant="ghost" onClick={() => setFilters({ price_min: '', price_max: '', property_type: [], amenities: [], instant_book: false })}>Clear all</Button>
          <div style={{ flex: 1 }} /><Button variant="primary" onClick={onApply}>Show places</Button>
        </div>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div style={{ width: 280 }}>
      <div className="shimmer" style={{ height: 200, borderRadius: 'var(--radius-card)' }} />
      <div className="shimmer" style={{ height: 15, width: '72%', borderRadius: 6, marginTop: 14 }} />
      <div className="shimmer" style={{ height: 13, width: '50%', borderRadius: 6, marginTop: 9 }} />
      <div className="shimmer" style={{ height: 13, width: '38%', borderRadius: 6, marginTop: 9 }} />
    </div>
  )
}

function MapView({ mobile, listings, stayMode, onOpen }) {
  const pins = [[24, 32], [52, 22], [40, 54], [68, 44], [30, 68], [60, 66], [46, 38], [74, 60]]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '380px 1fr', gap: 0, height: mobile ? 'auto' : 'calc(100vh - 118px)' }}>
      <div className="app-scroll" style={{ overflowY: mobile ? 'visible' : 'auto', padding: mobile ? '18px 16px' : '20px 24px', display: 'flex', flexDirection: 'column', gap: 18, order: mobile ? 2 : 1 }}>
        {listings.map((l) => <StayCardWide key={l.id} l={l} stayMode={stayMode} onOpen={onOpen} />)}
      </div>
      <div style={{ position: 'relative', order: mobile ? 1 : 2, height: mobile ? 260 : 'auto', minHeight: mobile ? 260 : 0 }}>
        <Photo tone={3} eyebrow="Map" label="Interactive map of the search area" style={{ position: 'absolute', inset: 0 }} />
        {!mobile && listings.map((l, i) => {
          const [x, y] = pins[i % pins.length]
          const price = stayMode === 'long' ? l.monthly_price : l.nightly_price
          return (
            <div key={l.id} onClick={() => onOpen(l)} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', background: 'var(--surface-raised)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 'var(--text-body-s)', padding: '6px 12px', borderRadius: 'var(--radius-pill)', boxShadow: 'var(--shadow-m)', cursor: 'pointer', border: '1px solid var(--border-subtle)' }}>
              ${price}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function BrowsePage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { isSaved, toggleSave } = useFavorites()
  const [searchParams] = useSearchParams()

  const [stayMode, setStayMode] = useState(searchParams.get('stay_type') === 'long' ? 'long' : 'short')
  const [view, setView] = useState('grid')
  const [drawer, setDrawer] = useState(false)
  const [amenities, setAmenities] = useState([])
  const [filters, setFilters] = useState({ price_min: '', price_max: '', property_type: [], amenities: [], instant_book: false })
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listingsApi.amenities().then((data) => setAmenities(data.results ?? data))
  }, [])

  useEffect(() => {
    setLoading(true)
    listingsApi
      .list({
        stay_type: stayMode,
        city: searchParams.get('city'),
        guests: searchParams.get('guests'),
        price_min: filters.price_min,
        price_max: filters.price_max,
        property_type: filters.property_type,
        amenities: filters.amenities,
        instant_book: filters.instant_book || undefined,
      })
      .then((data) => setListings(data.results))
      .finally(() => setLoading(false))
  }, [stayMode, filters, searchParams])

  const empty = !loading && listings.length === 0
  const openListing = (l) => navigate(`/listings/${l.id}`)

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <GlassNav mobile={mobile} active="Explore" />
      <FilterBar mobile={mobile} stayMode={stayMode} setStayMode={setStayMode} view={view} setView={setView} onOpenFilters={() => setDrawer(true)} count={listings.length} loading={loading} />

      {view === 'map' && !loading && !empty ? (
        <MapView mobile={mobile} listings={listings} stayMode={stayMode} onOpen={openListing} />
      ) : (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: mobile ? '18px 16px 40px' : '26px 32px 56px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-heading-l)' : 'var(--text-display-s)', color: 'var(--text-primary)' }}>
              {stayMode === 'long' ? 'Long stays' : 'Stays'}{searchParams.get('city') ? ` in ${searchParams.get('city')}` : ''}
            </h1>
            {mobile && !loading && !empty && <span style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}>{listings.length} places</span>}
          </div>

          {loading && (
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 280px))', gap: 26, justifyItems: mobile ? 'center' : 'start' }}>
              {Array.from({ length: mobile ? 3 : 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {empty && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: mobile ? '48px 16px' : '80px 20px', maxWidth: 460, margin: '0 auto' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--surface-sunken)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
                <Icon name="search" size={30} color="var(--text-muted)" />
              </div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>No stays match those filters</h2>
              <p style={{ margin: '10px 0 22px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>Try widening your dates, raising the price range, or removing a filter or two.</p>
              <Button variant="primary" onClick={() => setDrawer(true)}>Adjust filters</Button>
            </div>
          )}

          {!loading && !empty && (
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 26, justifyItems: mobile ? 'center' : 'start' }}>
              {listings.map((l) => (
                <StayCard key={l.id} l={l} stayMode={stayMode} onOpen={openListing} saved={isSaved(l.id)} onToggleSave={() => toggleSave(l.id)} />
              ))}
            </div>
          )}
        </div>
      )}

      {drawer && (
        <FilterDrawer
          mobile={mobile}
          stayMode={stayMode}
          filters={filters}
          setFilters={setFilters}
          amenities={amenities}
          onClose={() => setDrawer(false)}
          onApply={() => setDrawer(false)}
        />
      )}
    </div>
  )
}
