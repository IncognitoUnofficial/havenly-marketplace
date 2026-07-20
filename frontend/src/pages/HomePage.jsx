import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { ParallaxHero } from '../components/ParallaxHero'
import { SectionTitle } from '../components/SectionTitle'
import { StayCard } from '../components/StayCard'
import { Icon } from '../components/Icon'
import { Button } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useFavorites } from '../auth/FavoritesContext'
import { listingsApi } from '../api/listings'

const VALUE_PROPS = [
  { icon: 'clock', h: 'Stay for a night or a year', b: 'One place for short trips and long-term moves. Filter by how long you need, and prices show per night or per month to match.' },
  { icon: 'shield', h: 'Booked with protection', b: 'Every reservation is covered by our guarantee, with verified hosts and secure payments held until you check in.' },
  { icon: 'key', h: 'Furnished and move-in ready', b: 'Homes come furnished with utilities sorted, so you can arrive with a suitcase and settle in the same day.' },
  { icon: 'message', h: 'Talk to your host first', b: 'Message a host before you commit. Ask about the neighborhood, flexible dates, or a longer stay.' },
]

function HeroSearch({ mobile, stayMode, setStayMode, location, setLocation, guests, setGuests, onSearch }) {
  return (
    <div style={{ width: '100%', maxWidth: mobile ? '100%' : 780 }}>
      <div style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 'var(--radius-pill)', background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', border: 'var(--glass-border)', marginBottom: 12 }}>
        {[['short', 'A few nights'], ['long', 'A month or more']].map(([k, lbl]) => (
          <button key={k} onClick={() => setStayMode(k)} style={{ border: 'none', cursor: 'pointer', padding: '8px 16px', borderRadius: 'var(--radius-pill)', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', background: stayMode === k ? 'var(--surface-raised)' : 'transparent', color: stayMode === k ? 'var(--text-primary)' : 'var(--glass-text)', boxShadow: stayMode === k ? 'var(--shadow-xs)' : 'none' }}>{lbl}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: mobile ? 'stretch' : 'center', background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', border: 'var(--glass-border)', borderRadius: mobile ? 'var(--radius-l)' : 'var(--radius-pill)', boxShadow: 'var(--glass-shadow)', padding: mobile ? 12 : 6, paddingLeft: mobile ? 12 : 8 }}>
        <div style={{ flex: mobile ? 'none' : 1, padding: mobile ? '12px 4px' : '8px 18px', minWidth: 0 }}>
          <div style={{ fontSize: 'var(--text-caption)', fontWeight: 700, color: 'var(--glass-text)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="pin" size={13} color="var(--glass-text)" />Where</div>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Search destinations" style={{ border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)', width: '100%', padding: 0, marginTop: 2 }} />
        </div>
        {mobile ? <div style={{ height: 1, background: 'var(--glass-border)', margin: '4px 0' }} /> : <div style={{ width: 1, alignSelf: 'stretch', background: 'var(--glass-border)', margin: '6px 0' }} />}
        <div style={{ flex: mobile ? 'none' : 1, padding: mobile ? '12px 4px' : '8px 18px', minWidth: 0 }}>
          <div style={{ fontSize: 'var(--text-caption)', fontWeight: 700, color: 'var(--glass-text)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="users" size={13} color="var(--glass-text)" />Guests</div>
          <input type="number" min={1} value={guests} onChange={(e) => setGuests(e.target.value)} style={{ border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)', width: '100%', padding: 0, marginTop: 2 }} />
        </div>
        <button onClick={onSearch} style={{ marginTop: mobile ? 10 : 0, marginLeft: mobile ? 0 : 8, height: 52, borderRadius: mobile ? 'var(--radius-m)' : 'var(--radius-pill)', width: mobile ? '100%' : 'auto', padding: mobile ? 0 : '0 24px', border: 'none', background: 'var(--forest-600)', color: 'var(--fog-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-m)', flexShrink: 0 }}>
          <Icon name="search" size={18} color="#fff" />{mobile ? 'Search stays' : 'Search'}
        </button>
      </div>
    </div>
  )
}

export function HomePage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { isSaved, toggleSave } = useFavorites()
  const [stayMode, setStayMode] = useState('short')
  const [location, setLocation] = useState('')
  const [guests, setGuests] = useState(2)
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    listingsApi.list({ stay_type: stayMode }).then((data) => setFeatured(data.results.slice(0, 4)))
  }, [stayMode])

  const doSearch = () => {
    const params = new URLSearchParams()
    params.set('stay_type', stayMode)
    if (location) params.set('city', location)
    if (guests) params.set('guests', guests)
    navigate(`/browse?${params.toString()}`)
  }

  const heroH = mobile ? 560 : 620

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <ParallaxHero
        tone={4}
        height={heroH}
        eyebrow="Hero photo"
        label="Full-bleed hero: warm golden-hour shot of a lived-in furnished living room with open doors to a porch, natural light"
        overlay="linear-gradient(180deg, rgba(24,47,39,.55) 0%, rgba(24,47,39,.25) 40%, rgba(24,47,39,.60) 100%)"
      >
        <div style={{ position: 'relative', zIndex: 50 }}>
          <GlassNav mobile={mobile} active="Explore" transparent />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: mobile ? 70 : 78, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: mobile ? '0 20px 32px' : '0 40px', zIndex: 20 }}>
          <div style={{ maxWidth: 900, margin: mobile ? 0 : '0 auto', width: '100%' }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, color: '#fff', fontSize: mobile ? '2.1rem' : 'var(--text-display-xl)', lineHeight: 1.05, letterSpacing: 'var(--tracking-display)' }}>
              Stay a night. Stay a year.<br /><span style={{ fontStyle: 'italic', fontWeight: 400, color: 'var(--ochre-300)' }}>Stay as long as it feels right.</span>
            </h1>
            <p style={{ margin: '14px 0 26px', color: 'rgba(255,255,255,.9)', fontSize: mobile ? 'var(--text-body-m)' : 'var(--text-body-l)', maxWidth: 520 }}>
              Furnished homes and rooms for every kind of stay — from a weekend away to a permanent move.
            </p>
            <HeroSearch mobile={mobile} stayMode={stayMode} setStayMode={setStayMode} location={location} setLocation={setLocation} guests={guests} setGuests={setGuests} onSearch={doSearch} />
          </div>
        </div>
      </ParallaxHero>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '36px 20px 8px' : '64px 40px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 22, flexWrap: 'wrap' }}>
          <SectionTitle mobile={mobile} sub={stayMode === 'long' ? 'Homes set up for stays of a month or more' : 'Handpicked places, ready when you are'}>
            {stayMode === 'long' ? 'Featured long stays' : 'Featured stays near you'}
          </SectionTitle>
          <span onClick={() => navigate('/browse')} style={{ color: 'var(--text-link)', fontWeight: 600, fontSize: 'var(--text-body-s)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
            See all stays <Icon name="chevronRight" size={15} color="var(--text-link)" />
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 26, justifyItems: mobile ? 'center' : 'start' }}>
          {featured.map((l) => (
            <StayCard key={l.id} l={l} stayMode={stayMode} onOpen={(listing) => navigate(`/listings/${listing.id}`)} saved={isSaved(l.id)} onToggleSave={() => toggleSave(l.id)} />
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '40px 20px' : '72px 40px' }}>
        <SectionTitle mobile={mobile}>A calmer way to find a place</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(2, 1fr)', gap: mobile ? 20 : 28, marginTop: 8 }}>
          {VALUE_PROPS.map((v) => (
            <div key={v.h} style={{ display: 'flex', gap: 16, padding: mobile ? 4 : 8 }}>
              <div style={{ flexShrink: 0, width: 48, height: 48, borderRadius: 'var(--radius-m)', background: 'var(--forest-100)', color: 'var(--forest-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={v.icon} size={22} color="var(--forest-600)" />
              </div>
              <div>
                <h3 style={{ margin: '2px 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>{v.h}</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>{v.b}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--surface-brand)', color: 'var(--text-on-brand)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: mobile ? '40px 20px' : '64px 40px', display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: mobile ? 'flex-start' : 'center', gap: 28, justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 560 }}>
            <div style={{ fontSize: 'var(--text-label)', fontWeight: 700, letterSpacing: 'var(--tracking-label)', textTransform: 'uppercase', color: 'var(--ochre-300)', marginBottom: 12 }}>Hosting</div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-display-s)' : 'var(--text-display-m)', color: '#fff', lineHeight: 'var(--leading-heading)' }}>Have a place people would love to stay?</h2>
            <p style={{ margin: '14px 0 0', color: 'var(--forest-200)', fontSize: 'var(--text-body-l)' }}>List a room or a whole home. Set your own dates, welcome short trips or long stays, and get paid securely.</p>
          </div>
          <div style={{ flexShrink: 0 }}><Button variant="accent" size="lg" onClick={() => navigate('/host/apply')}>Start hosting</Button></div>
        </div>
      </div>

      <Footer mobile={mobile} />
    </div>
  )
}
