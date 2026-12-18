import { useEffect, useRef, useState } from 'react'
import { pinnedProgress, viewProgress } from '../lib/scroll.js'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!m) return
    const on = () => setReduced(m.matches)
    m.addEventListener?.('change', on)
    return () => m.removeEventListener?.('change', on)
  }, [])
  return reduced
}

/**
 * Returns [ref, p]: attach ref to a section; p (0..1) is its scroll progress.
 * mode 'pinned' = tall section with a sticky child; 'view' = passes through.
 * Updates at most once per animation frame, and only while on screen.
 */
export function useScrollProgress(mode = 'pinned') {
  const ref = useRef(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const v = mode === 'pinned' ? pinnedProgress(r.top, r.height, vh) : viewProgress(r.top, r.height, vh)
      setP((old) => (Math.abs(old - v) > 0.0005 ? v : old))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [mode])
  return [ref, p]
}
