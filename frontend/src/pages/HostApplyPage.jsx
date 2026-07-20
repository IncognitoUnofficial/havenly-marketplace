import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Icon } from '../components/Icon'
import { TextArea } from '../components/TextArea'
import { Button, Badge } from '../design-system'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../auth/AuthContext'
import { authApi } from '../api/auth'

export function HostApplyPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const { user, refresh } = useAuth()
  const [applications, setApplications] = useState(null)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user?.is_host_verified) {
      navigate('/host', { replace: true })
      return
    }
    authApi.hostApplications().then((data) => setApplications(data.results ?? data))
  }, [user, navigate])

  if (!applications) return null

  const pending = applications.find((a) => a.status === 'pending')

  const submit = async () => {
    setSubmitting(true)
    try {
      const created = await authApi.applyToHost({ note })
      setApplications((prev) => [created, ...prev])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100%', background: 'var(--surface-page)' }}>
      <GlassNav mobile={mobile} />
      <div style={{ maxWidth: 560, margin: '0 auto', padding: mobile ? '40px 20px 80px' : '72px 32px 96px' }}>
        {pending ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--ochre-100)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
              <Icon name="clock" size={30} color="var(--ochre-600)" />
            </div>
            <div style={{ marginBottom: 14 }}><Badge tone="warning">Application pending</Badge></div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-display-s)', color: 'var(--text-primary)' }}>We're reviewing your application.</h1>
            <p style={{ margin: '14px auto 0', maxWidth: 400, color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>
              This usually takes a day or two. We'll let you know as soon as you're approved to list a place.
            </p>
            <div style={{ marginTop: 26 }}><Button variant="ghost" size="md" onClick={() => navigate('/')}>Back home</Button></div>
          </div>
        ) : (
          <>
            <h1 style={{ margin: '0 0 8px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-display-s)', color: 'var(--text-primary)' }}>Become a Havenly host</h1>
            <p style={{ margin: '0 0 26px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-m)', lineHeight: 'var(--leading-body)' }}>
              Every host is reviewed before their first listing goes live — it keeps stays trustworthy for guests and hosts alike. Tell us a little about the place you'd like to list.
            </p>
            <TextArea label="What are you hoping to host?" rows={5} value={note} onChange={(e) => setNote(e.target.value)} placeholder="A spare room, a guest cottage, a whole apartment — tell us about it." helpText="A few sentences is plenty." />
            <div style={{ marginTop: 22 }}>
              <Button variant="primary" size="lg" disabled={submitting || !note.trim()} onClick={submit}>{submitting ? 'Sending…' : 'Submit application'}</Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
