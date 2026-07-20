import { useState } from 'react'

const PHOTO_TONES = [
  'linear-gradient(135deg,#e9e4d6 0%,#d7c9ae 100%)',
  'linear-gradient(135deg,#dde6e1 0%,#b3c6bb 100%)',
  'linear-gradient(135deg,#f7eeda 0%,#e3c592 100%)',
  'linear-gradient(135deg,#eeeae0 0%,#c9c2b2 100%)',
  'linear-gradient(135deg,#dbe3de 0%,#a7bcb0 100%)',
  'linear-gradient(135deg,#f0e8da 0%,#d6c09a 100%)',
]

function PhotoFill({ image, tone = 0, height }) {
  if (image) {
    return <div style={{ width: '100%', height, background: `url(${image}) center/cover` }} />
  }
  return (
    <div
      style={{
        width: '100%',
        height,
        background: PHOTO_TONES[tone % PHOTO_TONES.length],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="var(--ink-700)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.24 }}>
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9.5 21v-6h5v6" />
      </svg>
    </div>
  )
}

export function ListingCard({ image, photoTone = 0, title, location, price, priceUnit = 'night', rating, badge, saved = false, onToggleSave }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 280,
        fontFamily: 'var(--font-body)',
        cursor: 'pointer',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'transform var(--duration-base) var(--ease-out)',
      }}
    >
      <div
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-card)',
          overflow: 'hidden',
          boxShadow: hover ? 'var(--shadow-m)' : 'var(--shadow-s)',
          transition: 'box-shadow var(--duration-base) var(--ease-out)',
        }}
      >
        <PhotoFill image={image} tone={photoTone} height={200} />
        {badge && <div style={{ position: 'absolute', top: 12, left: 12 }}>{badge}</div>}
        <button
          aria-label="Save listing"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave && onToggleSave()
          }}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: 'none',
            background: 'rgba(36,33,25,.4)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'var(--ochre-500)' : 'none'} stroke={saved ? 'var(--ochre-500)' : 'white'} strokeWidth="2">
            <path d="M12 21s-7.5-4.6-10-9.2C.5 8 2 4 6 4c2.2 0 3.8 1.2 6 3.5C14.2 5.2 15.8 4 18 4c4 0 5.5 4 4 7.8C19.5 16.4 12 21 12 21z" />
          </svg>
        </button>
      </div>
      <div style={{ padding: '12px 2px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 'var(--text-body-m)', color: 'var(--text-primary)' }}>{title}</span>
          {rating && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-body-s)', color: 'var(--text-primary)', flexShrink: 0 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--ochre-500)">
                <path d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7L6 21l1.6-7-5.4-4.7 7.1-.7z" />
              </svg>
              {rating}
            </span>
          )}
        </div>
        <span style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-secondary)' }}>{location}</span>
        <span style={{ fontSize: 'var(--text-body-s)', color: 'var(--text-primary)', marginTop: 4 }}>
          <strong style={{ fontWeight: 700 }}>{price}</strong> / {priceUnit}
        </span>
      </div>
    </div>
  )
}
