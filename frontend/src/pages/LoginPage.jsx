import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { HavenlyLogo } from '../components/HavenlyLogo'
import { Button, Input, Checkbox } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../auth/ThemeContext'
import { ApiError } from '../api/client'

export function LoginPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const location = useLocation()
  const { login, signup } = useAuth()
  const { theme } = useTheme()

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', first_name: '' })
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const login_ = mode === 'login'

  const redirectAfter = () => {
    const to = location.state?.from?.pathname || '/'
    navigate(to, { replace: true })
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setErrors({})
    try {
      if (login_) await login({ ...form, remember })
      else await signup(form)
      redirectAfter()
    } catch (e) {
      if (e instanceof ApiError && e.data) setErrors(e.data)
      else setErrors({ detail: 'Something went wrong.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: mobile ? '100%' : '100vh', background: 'var(--surface-page)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: mobile ? '40px 20px' : '48px 24px' }}>
      <div style={{ width: '100%', maxWidth: 430 }}>
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <div style={{ display: 'inline-flex' }}><HavenlyLogo layout="full" variant={theme === 'dark' ? 'reversed' : 'color'} height={64} /></div>
          <h1 style={{ margin: '18px 0 6px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>{login_ ? 'Welcome back' : 'Create your account'}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)' }}>{login_ ? 'Good to see you again.' : "A few details and you're in."}</p>
        </div>
        <div style={{ background: 'var(--surface-raised)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-s)', padding: mobile ? 22 : 28 }}>
          <div style={{ display: 'flex', gap: 3, padding: 3, borderRadius: 'var(--radius-pill)', background: 'var(--surface-sunken)', marginBottom: 22 }}>
            {[['login', 'Log in'], ['signup', 'Sign up']].map(([k, lbl]) => (
              <button key={k} onClick={() => setMode(k)} style={{ flex: 1, border: 'none', cursor: 'pointer', padding: '9px 12px', borderRadius: 'var(--radius-pill)', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 'var(--text-body-s)', background: mode === k ? 'var(--surface-raised)' : 'transparent', color: mode === k ? 'var(--text-primary)' : 'var(--text-secondary)', boxShadow: mode === k ? 'var(--shadow-xs)' : 'none' }}>{lbl}</button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!login_ && <Input label="Full name" placeholder="Your name as it appears on ID" value={form.first_name} onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))} error={errors.first_name?.[0]} />}
            <Input label="Email" type="email" placeholder="you@email.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} error={errors.email?.[0]} />
            <Input label="Password" type="password" placeholder={login_ ? 'Your password' : 'At least 8 characters'} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} error={errors.password?.[0]} />
            {login_
              ? <Checkbox label="Keep me signed in" checked={remember} onChange={() => setRemember(!remember)} />
              : <p style={{ margin: 0, fontSize: 'var(--text-caption)', color: 'var(--text-muted)', lineHeight: 1.5 }}>By signing up you agree to Havenly's terms of service and privacy policy.</p>}
            {errors.detail && <p style={{ margin: 0, color: 'var(--feedback-error)', fontSize: 'var(--text-body-s)' }}>{errors.detail}</p>}
            <Button variant="primary" size="lg" disabled={submitting} onClick={handleSubmit}>{submitting ? 'Please wait…' : login_ ? 'Log in' : 'Create account'}</Button>
          </div>
        </div>
        <p style={{ textAlign: 'center', margin: '20px 0 0', fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}>
          {login_ ? 'New to Havenly? ' : 'Already have an account? '}
          <span onClick={() => setMode(login_ ? 'signup' : 'login')} style={{ color: 'var(--text-link)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>{login_ ? 'Create an account' : 'Log in'}</span>
        </p>
      </div>
    </div>
  )
}
