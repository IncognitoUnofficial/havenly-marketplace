import { Link, useNavigate } from 'react-router-dom'
import { HavenlyLogo } from './HavenlyLogo'
import { Avatar } from './Avatar'
import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../auth/ThemeContext'

const LINKS = [
  { label: 'Today', to: '/host' },
  { label: 'Inbox', to: '/host/inbox' },
]

export function HostHeader({ mobile, active = 'Today' }) {
  const { user } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: mobile ? '16px 16px 12px' : '14px 28px', background: 'var(--glass-bg)', WebkitBackdropFilter: 'var(--glass-blur)', backdropFilter: 'var(--glass-blur)', borderBottom: 'var(--glass-border)', boxShadow: 'var(--glass-shadow)', fontFamily: 'var(--font-body)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: mobile ? 14 : 30, minWidth: 0 }}>
        <Link to="/host"><HavenlyLogo variant={theme === 'dark' ? 'reversed' : 'color'} height={mobile ? 22 : 26} /></Link>
        {!mobile && (
          <div style={{ display: 'flex', gap: 20 }}>
            {LINKS.map((l) => (
              <Link key={l.label} to={l.to} style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: active === l.label ? 'var(--text-link)' : 'var(--glass-text)', borderBottom: active === l.label ? '2px solid var(--text-link)' : '2px solid transparent', paddingBottom: 3 }}>
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span onClick={() => navigate('/')} style={{ fontSize: 'var(--text-body-s)', fontWeight: 600, color: 'var(--glass-text)', cursor: 'pointer', whiteSpace: 'nowrap' }}>Switch to guest</span>
        <span onClick={() => navigate('/profile')} style={{ cursor: 'pointer', display: 'flex' }}><Avatar name={user?.first_name || user?.email || '?'} size={32} tone="ochre" /></span>
      </div>
    </div>
  )
}
