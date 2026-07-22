import { useEffect, useRef, useState } from 'react'
import { Photo } from './Photo'
import { Icon } from './Icon'

// Desktop grid arrangement per visible photo count (cover always first).
const GALLERY_LAYOUTS = {
  2: { cols: '1fr 1fr', rows: '1fr', coverSpan: {} },
  3: { cols: '2fr 1fr', rows: '1fr 1fr', coverSpan: { gridRow: '1 / 3' } },
  4: { cols: '1fr 1fr', rows: '1fr 1fr', coverSpan: {} },
  5: { cols: '2fr 1fr 1fr', rows: '1fr 1fr', coverSpan: { gridColumn: '1 / 2', gridRow: '1 / 3' } },
}

const HIDE_SCROLLBAR = { scrollbarWidth: 'none', msOverflowStyle: 'none' }

function Slide({ photo, tone, title, index, contain }) {
  if (photo.image) {
    return contain
      ? <img src={photo.image} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 'var(--radius-m)' }} />
      : <Photo image={photo.image} style={{ height: '100%' }} />
  }
  return (
    <div style={{ width: contain ? 'min(900px, 100%)' : '100%', height: contain ? '70%' : '100%', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
      <Photo tone={(tone + index) % 6} eyebrow={index === 0 ? 'Main photo' : 'Photo'} label={index === 0 ? title : ''} compact={!contain && index !== 0} style={{ height: '100%' }} />
    </div>
  )
}

// Full-screen, swipeable viewer. Native horizontal scroll-snap drives the swipe
// on touch/trackpad; arrow buttons and the keyboard drive it on desktop.
function Lightbox({ photos, index, tone, title, onClose }) {
  const scrollRef = useRef(null)
  const [active, setActive] = useState(index)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ left: index * el.clientWidth })
  }, [index])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const go = (dir) => {
    const el = scrollRef.current
    if (!el) return
    const next = Math.max(0, Math.min(photos.length - 1, active + dir))
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const arrow = { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 44, height: 44, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,.92)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: 'var(--shadow-m)' }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(16,28,24,.94)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', flexShrink: 0 }}>
        <span style={{ color: '#fff', fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-s)', fontWeight: 600 }}>{active + 1} / {photos.length}</span>
        <button onClick={onClose} aria-label="Close" style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', padding: 6 }}><Icon name="close" size={24} color="#fff" /></button>
      </div>
      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <div ref={scrollRef} onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={{ position: 'absolute', inset: 0, display: 'flex', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch', ...HIDE_SCROLLBAR }}>
          {photos.map((p, i) => (
            <div key={p.id ?? i} style={{ flex: '0 0 100%', height: '100%', scrollSnapAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
              <Slide photo={p} tone={tone} title={title} index={i} contain />
            </div>
          ))}
        </div>
        {active > 0 && <button onClick={() => go(-1)} aria-label="Previous photo" style={{ ...arrow, left: 16 }}><Icon name="chevronRight" size={22} color="var(--text-primary)" style={{ transform: 'rotate(180deg)' }} /></button>}
        {active < photos.length - 1 && <button onClick={() => go(1)} aria-label="Next photo" style={{ ...arrow, right: 16 }}><Icon name="chevronRight" size={22} color="var(--text-primary)" /></button>}
      </div>
    </div>
  )
}

// Swipeable single-frame carousel with dots — the mobile presentation.
function MobileCarousel({ ordered, frame, tone, title, onOpen }) {
  const [active, setActive] = useState(0)
  return (
    <div style={{ position: 'relative', ...frame }}>
      <div onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={{ display: 'flex', height: '100%', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch', ...HIDE_SCROLLBAR }}>
        {ordered.map((p, i) => (
          <div key={p.id ?? i} onClick={() => onOpen(i)} style={{ flex: '0 0 100%', height: '100%', scrollSnapAlign: 'center' }}>
            <Photo tone={(tone + i) % 6} eyebrow={i === 0 ? 'Main photo' : 'Photo'} label={i === 0 ? title : ''} image={p.image} style={{ height: '100%' }} />
          </div>
        ))}
      </div>
      {ordered.length > 1 && (
        <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6, pointerEvents: 'none' }}>
          {ordered.map((_, i) => (
            <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: i === active ? '#fff' : 'rgba(255,255,255,.5)', transition: 'background var(--duration-fast)' }} />
          ))}
        </div>
      )}
    </div>
  )
}

// Cover-first gallery: an Airbnb-style grid on desktop, a swipeable carousel on
// mobile, and a full-screen lightbox on tap/click. Falls back to a single frame
// for one photo or none.
export function PhotoGallery({ photos, tone, title, mobile }) {
  const ordered = [...(photos || [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover))
  const [lightbox, setLightbox] = useState(null)
  const height = mobile ? 260 : 400
  const frame = { borderRadius: 'var(--radius-card)', overflow: 'hidden', marginBottom: 28, height }
  const hasPhotos = ordered.length > 0
  const open = (i) => { if (hasPhotos) setLightbox(i) }

  let content
  if (!hasPhotos) {
    content = <div style={frame}><Photo tone={tone} eyebrow="Main photo" label={title} style={{ height: '100%' }} /></div>
  } else if (mobile) {
    content = <MobileCarousel ordered={ordered} frame={frame} tone={tone} title={title} onOpen={open} />
  } else if (ordered.length === 1) {
    content = (
      <div style={{ ...frame, cursor: 'zoom-in' }} onClick={() => open(0)}>
        <Photo tone={tone} eyebrow="Main photo" label={title} image={ordered[0].image} style={{ height: '100%' }} />
      </div>
    )
  } else {
    const items = ordered.slice(0, 5)
    const extra = ordered.length - items.length
    const cfg = GALLERY_LAYOUTS[items.length]
    content = (
      <div style={{ ...frame, display: 'grid', gridTemplateColumns: cfg.cols, gridTemplateRows: cfg.rows, gap: 8 }}>
        {items.map((p, i) => (
          <div key={p.id ?? i} onClick={() => open(i)} style={{ position: 'relative', cursor: 'zoom-in', ...(i === 0 ? cfg.coverSpan : {}) }}>
            <Photo tone={(tone + i) % 6} eyebrow={i === 0 ? 'Main photo' : 'Photo'} label={i === 0 ? title : ''} image={p.image} compact={i !== 0} style={{ height: '100%' }} />
            {i === items.length - 1 && extra > 0 && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(24,47,39,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 'var(--text-body-m)', pointerEvents: 'none' }}>
                +{extra} more
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      {content}
      {lightbox !== null && <Lightbox photos={ordered} index={lightbox} tone={tone} title={title} onClose={() => setLightbox(null)} />}
    </>
  )
}
