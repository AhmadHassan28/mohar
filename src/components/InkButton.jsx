import { useEffect, useId, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useScrollProgress.js'

/*
  A button made of stamp ink: on a mouse or trackpad, when the pointer comes
  near, a gooey tendril of ink stretches out of the button towards it and
  pulls back when it leaves. Touch screens and reduced motion get a plain
  button. Drawn with an SVG "goo" filter (blur + alpha threshold).
*/
const DOTS = 9
const REACH = 300

export default function InkButton({ children, onClick, className = '', ink = '#1B1236' }) {
  const reduced = usePrefersReducedMotion()
  const wrap = useRef(null)
  const circles = useRef([])
  const id = useId().replace(/:/g, '')

  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let target = { x: 0, y: 0, on: false }
    const tip = { x: 0, y: 0 }
    const mid = { x: 0, y: 0 }
    const tick = () => {
      raf = 0
      const k = target.on ? 0.16 : 0.12
      tip.x += ((target.on ? target.x : 0) - tip.x) * k
      tip.y += ((target.on ? target.y : 0) - tip.y) * k
      mid.x += (tip.x * 0.5 - mid.x) * 0.1
      mid.y += (tip.y * 0.5 - mid.y) * 0.1
      circles.current.forEach((c, i) => {
        if (!c) return
        const s = i / (DOTS - 1)
        // quadratic curve: button centre -> lagging middle -> tip
        const x = 2 * (1 - s) * s * mid.x + s * s * tip.x
        const y = 2 * (1 - s) * s * mid.y + s * s * tip.y
        c.setAttribute('cx', x.toFixed(1))
        c.setAttribute('cy', y.toFixed(1))
      })
      if (Math.hypot(tip.x, tip.y) > 0.5 || target.on) raf = requestAnimationFrame(tick)
    }
    const onMove = (e) => {
      const el = wrap.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const inside = Math.abs(dx) < r.width / 2 && Math.abs(dy) < r.height / 2
      target = { x: dx, y: dy, on: !inside && Math.hypot(dx, dy) < REACH }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reduced])

  return (
    <span ref={wrap} className="relative inline-block">
      {!reduced && (
        <svg className="pointer-events-none absolute top-1/2 left-1/2 overflow-visible" width="1" height="1" aria-hidden="true">
          <defs>
            <filter id={`goo${id}`} x="-400" y="-400" width="800" height="800" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="7" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
            </filter>
          </defs>
          <g filter={`url(#goo${id})`} fill={ink}>
            <rect x="-50" y="-18" width="100" height="36" rx="18" />
            {Array.from({ length: DOTS }, (_, i) => (
              <circle key={i} ref={(el) => (circles.current[i] = el)} cx="0" cy="0" r={lerpR(i)} />
            ))}
          </g>
        </svg>
      )}
      <button className={`relative ${className}`} onClick={onClick}>
        {children}
      </button>
    </span>
  )
}

function lerpR(i) {
  const s = i / (DOTS - 1)
  return (18 - s * 9 + (i === DOTS - 1 ? 5 : 0)).toFixed(1)
}
