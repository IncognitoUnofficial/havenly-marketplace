import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import { HavenlyLogo } from './HavenlyLogo'
import { Button } from '../design-system'
import { Avatar } from './Avatar'
import { useAuth } from '../auth/AuthContext'

export function GlassNav({ mobile, active, transparent = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const links = [
    { label: 'Explore', to: '/browse' },
    { label: 'Long stays', to: '/browse?stay_type=long' },
  ]

  const goHost = () => {
    if (!user) navigate('/login')
    else if (!user.is_host_verified) navigate('/host/apply')
    else navigate('/host')
  }

  const goAccount = () => {
    navigate(user ? '/profile' : '/login')
  }

  const base = {
    position: 'sticky',
    top: 0,
    zIndex: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    padding: mobile ? '12px 16px' : '14px 28px',
    fontFamily: 'var(--font-body)',
    background: transparent ? 'transparent' : 'var(--glass-bg)',
    WebkitBackdropFilter: transparent ? 'none' : 'var(--glass-blur)',
    backdropFilter: transparent ? 'none' : 'var(--glass-blur)',
    borderBottom: transparent ? '1px solid transparent' : 'var(--glass-border)',
    boxShadow: transparent ? 'none' : 'var(--glass-shadow)',
    color: transparent ? '#fff' : 'var(--glass-text)',
  }
  const linkColor = transparent ? 'rgba(255,255,255,.9)' : 'var(--glass-text)'
  const logoVariant = transparent ? 'reversed' : 'color'

  if (mobile) {
    return (
      <div style={base}>
        <Link to="/"><HavenlyLogo variant={logoVariant} height={22} /></Link>
        <button
          onClick={() => setMenuOpen((m) => !m)}
          aria-label="Menu"
          style={{ border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 6 }}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={22} color="currentColor" />
        </button>
        {menuOpen && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface-raised)', borderBottom: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-m)', padding: 12, display: 'flex', flexDirection: 'column', gap: 4, zIndex: 50 }}>
            {links.map((l) => (
              <Link key={l.label} to={l.to} onClick={() => setMenuOpen(false)} style={{ padding: '12px 10px', fontSize: 'var(--text-body-m)', fontWeight: 600, color: 'var(--text-primary)', borderRadius: 'var(--radius-m)' }}>
                {l.label}
              </Link>
            ))}
            <span onClick={() => { goHost(); setMenuOpen(false) }} style={{ padding: '12px 10px', fontSize: 'var(--text-body-m)', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer', borderRadius: 'var(--radius-m)' }}>
              Become a host
            </span>
            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />
            <div style={{ padding: 6 }}>
              <Button variant="primary" size="md" onClick={() => { goAccount(); setMenuOpen(false) }}>
                {user ? 'My account' : 'Log in or sign up'}
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={base}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
        <Link to="/"><HavenlyLogo variant={logoVariant} height={26} /></Link>
        <div style={{ display: 'flex', gap: 22 }}>
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              style={{
                fontSize: 'var(--text-body-s)',
                fontWeight: 600,
                color: active === l.label ? (transparent ? '#fff' : 'var(--text-link)') : linkColor,
                borderBottom: active === l.label ? `2px solid ${transparent ? '#fff' : 'var(--text-link)'}` : '2px solid transparent',
                paddingBottom: 3,
                transition: 'color var(--duration-fast)',
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={goHost} style={{ border: 'none', background: 'transparent', color: 'inherit', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', cursor: 'pointer' }}>
          Become a host
        </button>
        <div
          onClick={goAccount}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 6px 5px 14px',
            borderRadius: 'var(--radius-pill)',
            border: `1px solid ${transparent ? 'rgba(255,255,255,.5)' : 'var(--border-default)'}`,
            background: transparent ? 'rgba(255,255,255,.12)' : 'var(--surface-raised)',
            cursor: 'pointer',
          }}
        >
          <Icon name="menu" size={16} color={transparent ? '#fff' : 'var(--text-secondary)'} />
          <Avatar name={user?.first_name || user?.email || '?'} size={30} />
        </div>
      </div>
    </div>
  )
}
