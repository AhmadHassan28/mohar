import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n.js'

const ZOOM = 3
const LOUPE = 110 // magnifier diameter in CSS px

function initialCorners(w, h) {
  const ix = w * 0.1
  const iy = h * 0.1
  return [
    { x: ix, y: iy },
    { x: w - ix, y: iy },
    { x: w - ix, y: h - iy },
    { x: ix, y: h - iy },
  ]
}

/**
 * Shows the photo with 4 draggable corner handles (TL, TR, BR, BL).
 * Corners are stored in the image's own pixel coordinates; positions on screen
 * are percentages, so it works at any screen size.
 */
export default function CornerCropper({ image, onConfirm, onSkip, busy }) {
  const { t } = useI18n()
  const w = image.naturalWidth || image.width
  const h = image.naturalHeight || image.height
  const [corners, setCorners] = useState(() => initialCorners(w, h))
  const [active, setActive] = useState(-1)
  const boxRef = useRef(null)
  const loupeRef = useRef(null)

  function toImage(e) {
    const r = boxRef.current.getBoundingClientRect()
    const x = Math.min(w, Math.max(0, ((e.clientX - r.left) / r.width) * w))
    const y = Math.min(h, Math.max(0, ((e.clientY - r.top) / r.height) * h))
    return { x, y }
  }

  function onDown(i, e) {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setActive(i)
  }
  function onMove(i, e) {
    if (active !== i) return
    const p = toImage(e)
    setCorners((cs) => cs.map((c, k) => (k === i ? p : c)))
  }
  function onUp() {
    setActive(-1)
  }
  function onKey(i, e) {
    const step = (e.shiftKey ? 0.05 : 0.01) * Math.max(w, h)
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (!d) return
    e.preventDefault()
    setCorners((cs) => cs.map((c, k) => (k === i ? { x: Math.min(w, Math.max(0, c.x + d[0])), y: Math.min(h, Math.max(0, c.y + d[1])) } : c)))
  }

  // Magnifier: draw a zoomed-in patch around the active corner.
  useEffect(() => {
    if (active < 0 || !loupeRef.current || !boxRef.current) return
    const c = loupeRef.current
    const dpr = window.devicePixelRatio || 1
    c.width = LOUPE * dpr
    c.height = LOUPE * dpr
    const ctx = c.getContext('2d')
    const r = boxRef.current.getBoundingClientRect()
    const imgPerCss = w / r.width
    const srcSize = (LOUPE / ZOOM) * imgPerCss
    const p = corners[active]
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(image, p.x - srcSize / 2, p.y - srcSize / 2, srcSize, srcSize, 0, 0, c.width, c.height)
    ctx.strokeStyle = '#B42318'
    ctx.lineWidth = 2 * dpr
    ctx.beginPath()
    ctx.moveTo(c.width / 2, 0)
    ctx.lineTo(c.width / 2, c.height)
    ctx.moveTo(0, c.height / 2)
    ctx.lineTo(c.width, c.height / 2)
    ctx.stroke()
  }, [active, corners, image, w])

  const pts = corners.map((c) => `${c.x},${c.y}`).join(' ')
  const names = ['top-left', 'top-right', 'bottom-right', 'bottom-left']
  const a = corners[active]

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-brand">{t('mo_crop_title')}</p>
      <div ref={boxRef} className="relative mx-auto w-full touch-none select-none overflow-visible rounded-xl bg-black/5">
        <img src={image.src} alt="" className="block w-full rounded-xl" draggable="false" />
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          <polygon points={pts} fill="rgba(15,81,50,0.15)" stroke="#B42318" strokeWidth={Math.max(w, h) / 300} />
        </svg>
        {corners.map((c, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Corner ${names[i]}`}
            onPointerDown={(e) => onDown(i, e)}
            onPointerMove={(e) => onMove(i, e)}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={(e) => onKey(i, e)}
            className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full"
            style={{ left: `${(c.x / w) * 100}%`, top: `${(c.y / h) * 100}%` }}
          >
            <span className={`block h-6 w-6 rounded-full border-4 border-white shadow ${active === i ? 'bg-stamp' : 'bg-brand'}`} />
          </button>
        ))}
        {active >= 0 && a && (
          <canvas
            ref={loupeRef}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full border-4 border-white shadow-lg"
            style={{
              width: LOUPE,
              height: LOUPE,
              left: `calc(${(a.x / w) * 100}% - ${LOUPE / 2}px)`,
              top: `calc(${(a.y / h) * 100}% - ${LOUPE + 36}px)`,
            }}
          />
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn-ghost" onClick={onSkip} disabled={busy}>
          {t('mo_crop_skip')}
        </button>
        <button className="btn-primary" onClick={() => onConfirm(corners)} disabled={busy}>
          {busy ? t('mo_processing') : t('mo_crop_ok')}
        </button>
      </div>
    </div>
  )
}
