import { useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { SectionTitle } from '../components/SectionTitle'
import { StayCard } from '../components/StayCard'
import { Icon } from '../components/Icon'
import { Button } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useFavorites } from '../auth/FavoritesContext'

export function SavedPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { items, toggleSave } = useFavorites()

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)', display: 'flex', flexDirection: 'column' }}>
      <GlassNav mobile={mobile} />
      <div style={{ flex: 1, width: '100%', maxWidth: 1200, margin: '0 auto', padding: mobile ? '28px 20px 56px' : '48px 40px 80px' }}>
        <SectionTitle mobile={mobile} sub={items.length ? "Places you've hearted, all in one spot." : undefined}>Saved stays</SectionTitle>
        {items.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))', gap: 26, marginTop: 20 }}>
            {items.map(({ listing: l }) => (
              <StayCard key={l.id} l={l} stayMode={l.supports_long && !l.supports_short ? 'long' : 'short'} onOpen={(listing) => navigate(`/listings/${listing.id}`)} saved onToggleSave={() => toggleSave(l.id)} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: mobile ? '64px 12px' : '96px 0' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--surface-sunken)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Icon name="heart" size={30} color="var(--text-muted)" />
            </div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-l)', color: 'var(--text-primary)' }}>No saved stays yet</h3>
            <p style={{ margin: '10px auto 24px', maxWidth: 360, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>When you favorite a place, it'll show up here — ready for when your plans firm up.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/browse')}>Browse stays</Button>
          </div>
        )}
      </div>
      <Footer mobile={mobile} />
    </div>
  )
}
