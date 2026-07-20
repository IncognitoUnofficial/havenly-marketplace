import { useEffect, useRef } from 'react'
import { Photo } from './Photo'

export function ParallaxHero({ image, tone = 4, label, eyebrow = 'Hero photo', height, overlay, children }) {
  const wrapRef = useRef(null)
  const bgRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const scroller = wrap.closest('.app-scroll')
    let raf = 0
    const apply = () => {
      raf = 0
      const t = wrap.getBoundingClientRect().top
      if (bgRef.current) bgRef.current.style.transform = `translate3d(0, ${t * -0.32}px, 0)`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply) }
    window.addEventListener('scroll', onScroll, { passive: true })
    if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true })
    apply()
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (scroller) scroller.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={wrapRef} style={{ position: 'relative', height, overflow: 'hidden' }}>
      <div ref={bgRef} style={{ position: 'absolute', inset: '-38% 0', willChange: 'transform' }}>
        <Photo tone={tone} image={image} label={label} eyebrow={eyebrow} style={{ height: '100%' }} />
      </div>
      {overlay && <div style={{ position: 'absolute', inset: 0, background: overlay }} />}
      <div style={{ position: 'relative', height: '100%' }}>{children}</div>
    </div>
  )
}
