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
 *
 * Smoothing: the real scroll position jumps in steps (mouse-wheel notches,
 * fast flicks). Instead of following it exactly, p glides towards it with
 * exponential smoothing (time constant ~110 ms), so every scroll-driven
 * animation eases in and out by itself without taking over the scrollbar.
 * Off-screen sections stop updating.
 */
const TAU = 110 // ms

export function useScrollProgress(mode = 'pinned', { smooth = true } = {}) {
  const ref = useRef(null)
  const [p, setP] = useState(0)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    let raf = 0
    let shown = 0
    let target = 0
    let last = 0
    const measure = () => {
      const el = ref.current
      if (!el) return null
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < -vh || r.top > 2 * vh) return null // far off screen
      return mode === 'pinned' ? pinnedProgress(r.top, r.height, vh) : viewProgress(r.top, r.height, vh)
    }
    const frame = (now) => {
      raf = 0
      const m = measure()
      if (m == null) return
      target = m
      const instant = !smooth || reduced
      const dt = last ? Math.min(64, now - last) : 16
      last = now
      shown = instant ? target : shown + (target - shown) * (1 - Math.exp(-dt / TAU))
      if (Math.abs(target - shown) < 0.0004) shown = target
      setP((old) => (Math.abs(old - shown) > 0.0002 ? shown : old))
      if (shown !== target) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    // first read is instant (no glide on page load / reload mid-page)
    const m = measure()
    if (m != null) {
      shown = target = m
      setP(m)
    }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    return () => {
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [mode, smooth, reduced])
  return [ref, p]
}
