import { Outlet, useLocation } from 'react-router-dom'
import { GlassNav } from '../GlassNav'
import { Footer } from '../Footer'
import { useIsMobile } from '../../hooks/useIsMobile'

// Highlight "Explore" on the home page, search, and any listing detail.
function guestActive(pathname) {
  if (pathname === '/' || pathname === '/browse' || pathname.startsWith('/listings/')) return 'Explore'
  return undefined
}

// Guest-facing shell: renders the GlassNav + Footer around the page content.
// A few routes opt out of the defaults:
//   Home renders its own transparent nav inside the hero, so we skip ours.
//   Browse / Inbox / Host apply have no footer.
//   Inbox locks to viewport height and scrolls internally.
export function GuestLayout() {
  const mobile = useIsMobile()
  const { pathname } = useLocation()

  const showNav = pathname !== '/'
  const showFooter = !['/browse', '/inbox', '/host/apply'].includes(pathname)
  const fullHeight = pathname === '/inbox'

  return (
    <div
      style={{
        background: 'var(--surface-page)',
        display: 'flex',
        flexDirection: 'column',
        height: fullHeight ? '100vh' : undefined,
        minHeight: fullHeight ? undefined : '100vh',
      }}
    >
      {showNav && <GlassNav mobile={mobile} active={guestActive(pathname)} />}
      <div style={{ flex: 1, minHeight: 0, display: fullHeight ? 'flex' : 'block', flexDirection: 'column' }}>
        <Outlet />
      </div>
      {showFooter && <Footer mobile={mobile} />}
    </div>
  )
}
