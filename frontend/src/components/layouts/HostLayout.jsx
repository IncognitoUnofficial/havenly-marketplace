import { Outlet, useLocation } from 'react-router-dom'
import { HostHeader } from '../HostHeader'
import { useIsMobile } from '../../hooks/useIsMobile'

function hostActive(pathname) {
  if (pathname === '/host') return 'Today'
  if (pathname.startsWith('/host/inbox')) return 'Inbox'
  return 'Listings'
}

// Host-facing shell: renders the HostHeader around the page content.
// Host pages never carry a footer. The shared Inbox in host mode locks to
// viewport height and scrolls internally.
export function HostLayout() {
  const mobile = useIsMobile()
  const { pathname } = useLocation()
  const fullHeight = pathname === '/host/inbox'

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
      <HostHeader mobile={mobile} active={hostActive(pathname)} />
      <div style={{ flex: 1, minHeight: 0, display: fullHeight ? 'flex' : 'block', flexDirection: 'column' }}>
        <Outlet />
      </div>
    </div>
  )
}
