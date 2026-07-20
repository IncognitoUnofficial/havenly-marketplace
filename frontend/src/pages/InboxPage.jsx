import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GlassNav } from '../components/GlassNav'
import { Icon } from '../components/Icon'
import { Avatar } from '../components/Avatar'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../auth/AuthContext'
import { conversationsApi } from '../api/conversations'

function ThreadRow({ t, active, onClick, mobile }) {
  return (
    <div onClick={onClick} style={{ display: 'flex', gap: 12, padding: '14px 14px', cursor: 'pointer', borderRadius: 'var(--radius-m)', background: active && !mobile ? 'var(--surface-sunken)' : 'transparent', alignItems: 'flex-start' }}>
      <Avatar name={t.other_participant?.name || '?'} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{t.other_participant?.name}</span>
          <span style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{t.last_message ? new Date(t.last_message.created_at).toLocaleDateString() : ''}</span>
        </div>
        {t.listing_title && <div style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)', marginTop: 1 }}>{t.listing_title}</div>}
        <div style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.last_message?.body}</div>
      </div>
    </div>
  )
}

function Bubble({ m, meId }) {
  const me = m.sender.id === meId
  return (
    <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start' }}>
      <div style={{ maxWidth: '76%' }}>
        <div style={{ padding: '11px 15px', borderRadius: me ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: me ? 'var(--forest-600)' : 'var(--surface-raised)', color: me ? 'var(--fog-100)' : 'var(--text-primary)', border: me ? 'none' : '1px solid var(--border-subtle)', fontSize: 'var(--text-body-m)', lineHeight: 1.5, boxShadow: 'var(--shadow-xs)' }}>{m.body}</div>
        <div style={{ fontSize: 'var(--text-caption)', color: 'var(--text-muted)', marginTop: 4, textAlign: me ? 'right' : 'left' }}>{new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>
      </div>
    </div>
  )
}

function Conversation({ mobile, thread, meId, onBackToList, onOpenListing }) {
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')

  const loadMessages = () => conversationsApi.messages(thread.id).then(setMessages)
  useEffect(() => { loadMessages() }, [thread.id])

  const send = async () => {
    if (!draft.trim()) return
    const text = draft
    setDraft('')
    const created = await conversationsApi.sendMessage(thread.id, text)
    setMessages((prev) => [...prev, created])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-raised)' }}>
        {mobile && <span onClick={onBackToList} style={{ cursor: 'pointer', display: 'flex' }}><Icon name="arrowLeft" size={20} color="var(--text-primary)" /></span>}
        <Avatar name={thread.other_participant?.name || '?'} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-body-m)' }}>{thread.other_participant?.name}</div>
        </div>
        {thread.listing_id && !mobile && (
          <span onClick={() => onOpenListing(thread.listing_id)} style={{ color: 'var(--text-link)', fontWeight: 600, fontSize: 'var(--text-body-s)', cursor: 'pointer' }}>View listing</span>
        )}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: mobile ? '18px 16px' : '24px 22px', display: 'flex', flexDirection: 'column', gap: 16, background: 'var(--surface-page)' }} className="app-scroll">
        {messages.map((m) => <Bubble key={m.id} m={m} meId={meId} />)}
      </div>
      <div style={{ padding: mobile ? '10px 12px 14px' : '14px 18px', borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-raised)', display: 'flex', gap: 10, alignItems: 'center' }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={`Message ${thread.other_participant?.name || ''}…`} style={{ flex: 1, font: 'inherit', fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-m)', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-default)', background: 'var(--surface-page)', outline: 'none' }} />
        <button onClick={send} aria-label="Send" style={{ width: 44, height: 44, borderRadius: '50%', border: 'none', background: draft ? 'var(--forest-600)' : 'var(--surface-sunken)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name="send" size={18} color={draft ? '#fff' : 'var(--text-muted)'} />
        </button>
      </div>
    </div>
  )
}

export function InboxPage() {
  const mobile = useIsMobile()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [threads, setThreads] = useState([])
  const [activeId, setActiveId] = useState(location.state?.conversationId || null)
  const [view, setView] = useState('list')

  useEffect(() => {
    conversationsApi.list().then((data) => {
      setThreads(data)
      if (!activeId && data.length) setActiveId(data[0].id)
      if (location.state?.conversationId) setView('thread')
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const thread = threads.find((t) => t.id === activeId)

  const list = (
    <div style={{ borderRight: mobile ? 'none' : '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ padding: '18px 16px 10px' }}>
        <h1 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 'var(--text-heading-xl)', color: 'var(--text-primary)' }}>Inbox</h1>
      </div>
      <div className="app-scroll" style={{ flex: 1, overflowY: 'auto', padding: '4px 8px 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {threads.length === 0 && <p style={{ padding: '0 8px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-s)' }}>No conversations yet.</p>}
        {threads.map((t) => (
          <ThreadRow key={t.id} t={t} mobile={mobile} active={t.id === activeId} onClick={() => { setActiveId(t.id); setView('thread') }} />
        ))}
      </div>
    </div>
  )

  return (
    <div style={{ height: mobile ? '100%' : '100vh', display: 'flex', flexDirection: 'column', background: 'var(--surface-page)' }}>
      <GlassNav mobile={mobile} />
      <div style={{ flex: 1, minHeight: 0, width: '100%', maxWidth: 1200, margin: '0 auto', paddingBottom: mobile ? 0 : 24, display: 'grid', gridTemplateColumns: mobile ? '1fr' : '340px 1fr', background: 'var(--surface-raised)', borderLeft: mobile ? 'none' : '1px solid var(--border-subtle)', borderRight: mobile ? 'none' : '1px solid var(--border-subtle)' }}>
        {mobile
          ? (view === 'list' ? list : thread && <Conversation mobile thread={thread} meId={user?.id} onBackToList={() => setView('list')} onOpenListing={(id) => navigate(`/listings/${id}`)} />)
          : <>{list}{thread && <Conversation thread={thread} meId={user?.id} onOpenListing={(id) => navigate(`/listings/${id}`)} />}</>}
      </div>
    </div>
  )
}
