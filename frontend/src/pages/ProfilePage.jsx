import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Footer } from '../components/Footer'
import { Avatar } from '../components/Avatar'
import { Icon } from '../components/Icon'
import { Button, Badge, Input, Select, Switch } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../auth/ThemeContext'
import { authApi } from '../api/auth'

function Card({ title, children, action }) {
  return (
    <section style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
        <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-m)', color: 'var(--text-primary)' }}>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

function ToggleRow({ label, sub, checked, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
      <div>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{label}</div>
        {sub && <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)', marginTop: 2 }}>{sub}</div>}
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  )
}

export function ProfilePage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { user, logout, setUser } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '' })
  const [prefs, setPrefs] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (user) setForm({ first_name: user.first_name || '', last_name: user.last_name || '', phone: user.phone || '' })
  }, [user])

  useEffect(() => {
    authApi.preferences().then(setPrefs)
  }, [])

  const savePersonalInfo = async () => {
    setSaving(true)
    setSaved(false)
    try {
      const updated = await authApi.updateMe(form)
      setUser(updated)
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  const updatePref = async (patch) => {
    const updated = await authApi.updatePreferences(patch)
    setPrefs(updated)
  }

  const handleSignOut = async () => {
    await logout()
    navigate('/')
  }

  if (!user || !prefs) return null

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)', display: 'flex', flexDirection: 'column' }}>
      <GlassNav mobile={mobile} />
      <div style={{ flex: 1, width: '100%', maxWidth: 980, margin: '0 auto', padding: mobile ? '28px 20px 56px' : '48px 32px 80px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 34, flexWrap: 'wrap' }}>
          <Avatar name={user.first_name || user.email} size={mobile ? 60 : 74} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: mobile ? 'var(--text-heading-xl)' : 'var(--text-display-s)', color: 'var(--text-primary)' }}>{user.first_name || user.email}</h1>
            <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', margin: '4px 0 10px' }}>{user.email}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user.is_host_verified && <Badge tone="brand">Verified host</Badge>}
              <Badge tone="neutral">Email confirmed</Badge>
            </div>
          </div>
          <Button variant="ghost" size="sm" iconLeft={<Icon name="logout" size={16} color="var(--text-primary)" />} onClick={handleSignOut}>Sign out</Button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 24, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Card title="Personal info">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Input label="First name" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} />
                <Input label="Last name" value={form.last_name} onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))} />
                <Input label="Email" value={user.email} disabled />
                <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                <div>
                  <Button variant="secondary" size="sm" onClick={savePersonalInfo} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
                  {saved && <span style={{ marginLeft: 10, color: 'var(--feedback-success)', fontSize: 'var(--text-body-s)' }}>Saved.</span>}
                </div>
              </div>
            </Card>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Card title="Notifications">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <ToggleRow label="Trip updates" sub="Check-in details, changes, and reminders" checked={prefs.notify_trips} onChange={() => updatePref({ notify_trips: !prefs.notify_trips })} />
                <ToggleRow label="Messages" sub="When a host writes to you" checked={prefs.notify_messages} onChange={() => updatePref({ notify_messages: !prefs.notify_messages })} />
                <ToggleRow label="Deals and inspiration" sub="Occasional picks for places you've searched" checked={prefs.notify_deals} onChange={() => updatePref({ notify_deals: !prefs.notify_deals })} />
              </div>
            </Card>
            <Card title="Preferences">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Select label="Currency" value={prefs.currency} onChange={(e) => updatePref({ currency: e.target.value })} options={[{ value: 'usd', label: '$ USD — US dollar' }, { value: 'eur', label: '€ EUR — Euro' }, { value: 'gbp', label: '£ GBP — British pound' }]} />
                <Select label="Language" value={prefs.language} onChange={(e) => updatePref({ language: e.target.value })} options={[{ value: 'en', label: 'English (US)' }, { value: 'es', label: 'Español' }, { value: 'fr', label: 'Français' }]} />
                <ToggleRow label="Dark mode" sub="Easy on the eyes at night" checked={theme === 'dark'} onChange={toggleTheme} />
              </div>
            </Card>
          </div>
        </div>
      </div>
      <Footer mobile={mobile} />
    </div>
  )
}
