import { useLayoutEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { useSampleImages } from '../hooks/useSampleImages.js'
import { seg, lerp, easeOut, easeIn } from '../lib/scroll.js'
import { stackLabels } from '../lib/labels.js'

/*
  Exploded view: the card tips over and its parts lift off as labelled
  layers — photo, names, date of birth, identity number. Then a new layer,
  the Mohar, comes down over all of them, and the card closes up again,
  stamped. Pinned; p = 0..1:
    0.04–0.22  card tips into a 3D view
    0.20–0.50  the four parts lift one after another, labels appear
    0.54–0.68  the Mohar layer drops in from above
    0.74–0.90  everything closes back flat: the stamped card
*/
// parts of the sample card (namoona-front.svg, 856×540 units)
const PARTS = [
  { x: 40, y: 112, w: 200, h: 250 },
  { x: 268, y: 112, w: 420, h: 150 },
  { x: 268, y: 272, w: 380, h: 66 },
  { x: 268, y: 354, w: 420, h: 74 },
]
const W = 856
const H = 540

function crop(src, { x, y, w, h }) {
  return {
    left: `${(x / W) * 100}%`,
    top: `${(y / H) * 100}%`,
    width: `${(w / W) * 100}%`,
    height: `${(h / H) * 100}%`,
    backgroundImage: `url(${src})`,
    backgroundSize: `${(W / w) * 100}% ${(H / h) * 100}%`,
    backgroundPosition: `${(x / (W - w)) * 100}% ${(y / (H - h)) * 100}%`,
  }
}

// Labels are flat (not in the 3D scene): each one sits in a column to the
// right of the card, and a leader line joins it to its layer. Their places are
// worked out every frame in placeLabels(), so they never sit on top of each
// other however the layers line up on screen.
function Label({ title, text, tone, innerRef }) {
  return (
    <div ref={innerRef} className="pointer-events-none absolute top-0 left-0 opacity-0 will-change-transform">
      <span className={`block max-w-[min(15rem,42vw)] rounded-lg px-2 py-1 text-left leading-tight ${tone === 'seal' ? 'bg-seal text-paper' : 'bg-toner text-paper'}`}>
        <b className="block text-[clamp(.72rem,2.6vw,1rem)]">{title}</b>
        <span className="hidden text-[clamp(.62rem,2.2vw,.85rem)] opacity-80 sm:block short:hidden">{text}</span>
      </span>
    </div>
  )
}

export default function ExplodedCard() {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const imgs = useSampleImages()
  const [ref, raw] = useScrollProgress('pinned')
  const p = reduced ? 1 : raw
  const layers = t('ex_layers')
  const [mTitle, mText] = t('ex_mohar')

  const close = easeIn(seg(p, 0.74, 0.9))
  const tip = easeOut(seg(p, 0.04, 0.22)) * (1 - close)
  const rx = 56 * tip
  const rz = -32 * tip
  const lift = (i) => easeOut(seg(p, 0.2 + i * 0.075, 0.29 + i * 0.075)) * (1 - close)
  const drop = easeOut(seg(p, 0.54, 0.68))
  // the gap between layers also shrinks on short screens so the stack fits
  const gap = 'min(10.5vw, 62px, 6.2svh)'
  const layerNow = p >= 0.2 && p < 0.5 ? Math.min(3, Math.floor((p - 0.2) / 0.075)) : -1
  const caption = p < 0.2 ? t('ex_c1') : layerNow >= 0 ? null : p < 0.74 ? t('ex_c2') : t('story_c5')
  const captionKey = caption ?? 'layer' + layerNow
  const stageRef = useRef(null)
  const lineRefs = useRef([])
  const partRefs = useRef([])
  const labelRefs = useRef([])
  const shows = [0, 1, 2, 3].map(lift).concat(drop * (1 - close))

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const S = stage.getBoundingClientRect()
    const items = []
    shows.forEach((show, i) => {
      const lab = labelRefs.current[i]
      const part = partRefs.current[i]
      if (!lab || !part) return
      if (show < 0.02) {
        lab.style.opacity = 0
        lineRefs.current[i]?.setAttribute('d', '')
        return
      }
      const r = part.getBoundingClientRect()
      // the Mohar sheet is the whole card: point at its upper right part
      const y = i === 4 ? r.top + r.height * 0.3 : r.top + r.height / 2
      items.push({ i, show, lab, ax: r.right - r.width * 0.12 - S.left, y: y - S.top, h: lab.offsetHeight, w: lab.offsetWidth })
    })
    const pad = 8
    const colX = Math.min(Math.max(0, ...items.map((it) => it.ax)) + Math.min(48, S.width * 0.06), S.width - Math.max(0, ...items.map((it) => it.w)) - pad)
    stackLabels(items, { top: pad, bottom: S.height - pad })
    for (const it of items) {
      it.lab.style.opacity = it.show
      it.lab.style.transform = `translate(${colX}px, ${it.top}px)`
      const ly = it.top + it.h / 2
      const line = lineRefs.current[it.i]
      if (line) {
        line.setAttribute('d', `M${it.ax} ${it.y}L${colX - 4} ${ly}`)
        line.style.opacity = it.show
      }
    }
  })

  return (
    <section ref={ref} className="relative bg-paper" style={{ height: reduced ? 'auto' : '340svh' }} aria-labelledby="ex-h">
      <div className={`${reduced ? 'py-20' : 'sticky top-0 h-[100svh]'} flex flex-col overflow-hidden px-4 pt-20 pb-24 sm:px-16 short:pt-12 short:pb-12`}>
        <h2 id="ex-h" className="display relative z-10 mx-auto max-w-6xl shrink-0 self-stretch text-[clamp(2.2rem,7vw,5rem)] short:text-[2rem] leading-[0.95]">
          {t('ex_title')}
        </h2>

        <div ref={stageRef} className={`relative flex min-h-0 flex-1 items-center justify-center ${reduced ? 'my-10 min-h-[60svh]' : ''}`} style={{ perspective: '1400px' }}>
          <div
            className="relative mt-[18%] w-[min(54vw,440px,46svh)] sm:mt-[6%] -translate-x-[26%] sm:w-[min(36vw,520px,50svh)] sm:-translate-x-[24%]"
            style={{ aspectRatio: `${W} / ${H}`, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateZ(${rz}deg)` }}
          >
            {imgs && (
              <>
                {/* the card body; holes where parts have lifted away */}
                <div className="absolute inset-0 rounded-[10px] shadow-[0_20px_50px_rgba(27,18,54,.25)]" style={{ backgroundImage: `url(${imgs.plain})`, backgroundSize: '100% 100%' }} />
                {PARTS.map((r, i) => (
                  <div key={'h' + i} className="absolute rounded-md border-2 border-dashed border-toner/40 bg-[#e9f6ef]" style={{ ...crop(imgs.plain, r), backgroundImage: 'none', opacity: lift(i) }} />
                ))}
                {/* the parts */}
                {PARTS.map((r, i) => (
                  <div
                    key={'p' + i}
                    ref={(el) => (partRefs.current[i] = el)}
                    className="absolute rounded-md"
                    style={{
                      ...crop(imgs.plain, r),
                      transformStyle: 'preserve-3d',
                      transform: `translateZ(calc(${lift(i)} * ${gap} * ${i + 1}))`,
                      boxShadow: lift(i) > 0.05 ? '0 10px 18px rgba(27,18,54,.25)' : 'none',
                    }}
                  >
                  </div>
                ))}
                {/* the Mohar layer */}
                <div
                  ref={(el) => (partRefs.current[4] = el)}
                  className="absolute inset-0 rounded-[10px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    backgroundImage: `url(${imgs.layer})`,
                    backgroundSize: '100% 100%',
                    opacity: drop,
                    transform: `translateZ(calc(${gap} * ${lerp(6.4, 5.2, drop) * (1 - close)}))`,
                    outline: drop > 0 && close < 1 ? `2px dashed rgba(190,42,31,${0.6 * (1 - close)})` : 'none',
                  }}
                />
              </>
            )}
          </div>
          {!reduced && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <svg className="absolute inset-0 h-full w-full overflow-visible">
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} ref={(el) => (lineRefs.current[i] = el)} fill="none" stroke={i === 4 ? '#c9381f' : '#1b1236'} strokeWidth="1.5" />
                ))}
              </svg>
              {layers.map(([a, b], i) => (
                <Label key={a} title={a} text={b} innerRef={(el) => (labelRefs.current[i] = el)} />
              ))}
              <Label title={mTitle} text={mText} tone="seal" innerRef={(el) => (labelRefs.current[4] = el)} />
            </div>
          )}
        </div>

        {/* the same labels for screen readers (and shown when motion is reduced) */}
        <ul className={reduced ? 'mx-auto my-6 max-w-xl list-disc space-y-1 ps-6 text-lg' : 'sr-only'}>
          {layers.map(([a, b]) => (
            <li key={a}>
              {a}: {b}
            </li>
          ))}
          <li>
            {mTitle}: {mText}
          </li>
        </ul>

        <div className="mx-auto min-h-[5.5rem] max-w-[36ch] shrink-0 short:max-w-[52ch] short:min-h-0 short:py-1.5 rounded-2xl bg-raat px-4 py-3 text-center text-paper shadow-[3px_4px_0_rgba(27,18,54,.2)]" aria-hidden="true">
          <p key={captionKey} className="text-[clamp(1.05rem,2.6vw,1.45rem)] short:text-sm leading-snug font-bold motion-safe:animate-[cap_420ms_cubic-bezier(.2,.8,.2,1)]">
            {caption ?? (
              <>
                <span className="text-haldi">{layers[layerNow][0]}</span>
                <span className="block text-paper/85">{layers[layerNow][1]}</span>
              </>
            )}
          </p>
        </div>
        <p className="sr-only" aria-live="polite">
          {caption ?? `${layers[layerNow][0]}: ${layers[layerNow][1]}`}
        </p>
      </div>
    </section>
  )
}
