import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { useSampleImages } from '../hooks/useSampleImages.js'
import { seg, lerp, easeOut, easeIn } from '../lib/scroll.js'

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

function Label({ title, text, show, tone = 'toner', left = '100%' }) {
  // sits at the right edge of its layer, turned back to face the viewer
  return (
    <div
      className="pointer-events-none absolute top-1/2 flex items-center"
      style={{ left, opacity: show, transform: `translateY(-50%) rotateZ(var(--rz-inv)) rotateX(var(--rx-inv))`, transformOrigin: 'left center' }}
    >
      <span className={`h-0.5 w-[clamp(14px,5vw,48px)] ${tone === 'seal' ? 'bg-seal' : 'bg-toner'}`} />
      <span className={`ml-1 rounded-lg px-2 py-1 text-left leading-tight whitespace-nowrap ${tone === 'seal' ? 'bg-seal text-paper' : 'bg-toner text-paper'}`}>
        <b className="block text-[clamp(.72rem,2.6vw,1rem)]">{title}</b>
        <span className="hidden text-[clamp(.62rem,2.2vw,.85rem)] opacity-80 sm:block">{text}</span>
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
  const gap = 'clamp(40px, 10.5vw, 66px)'
  const layerNow = p >= 0.2 && p < 0.5 ? Math.min(3, Math.floor((p - 0.2) / 0.075)) : -1
  const caption = p < 0.2 ? t('ex_c1') : layerNow >= 0 ? null : p < 0.74 ? t('ex_c2') : t('story_c5')
  const captionKey = caption ?? 'layer' + layerNow
  const vars = { '--rx-inv': `${-rx}deg`, '--rz-inv': `${-rz}deg` }

  return (
    <section ref={ref} className="relative bg-paper" style={{ height: reduced ? 'auto' : '340svh' }} aria-labelledby="ex-h">
      <div className={`${reduced ? 'py-20' : 'sticky top-0 h-[100svh]'} flex flex-col overflow-hidden px-4 pt-20 pb-24 sm:px-16`}>
        <h2 id="ex-h" className="display mx-auto max-w-6xl self-stretch text-[clamp(2.2rem,7vw,5rem)] leading-[0.95]">
          {t('ex_title')}
        </h2>

        <div className={`relative flex flex-1 items-center justify-center ${reduced ? 'my-10' : ''}`} style={{ perspective: '1400px' }}>
          <div
            className="relative w-[min(54vw,440px)] -translate-x-[26%] sm:w-[min(38vw,520px)] sm:-translate-x-[18%]"
            style={{ aspectRatio: `${W} / ${H}`, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateZ(${rz}deg)`, ...vars }}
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
                    className="absolute rounded-md"
                    style={{
                      ...crop(imgs.plain, r),
                      transformStyle: 'preserve-3d',
                      transform: `translateZ(calc(${lift(i)} * ${gap} * ${i + 1}))`,
                      boxShadow: lift(i) > 0.05 ? '0 10px 18px rgba(27,18,54,.25)' : 'none',
                    }}
                  >
                    <Label title={layers[i][0]} text={layers[i][1]} show={lift(i)} left={`${((W - r.x) / r.w) * 100}%`} />
                  </div>
                ))}
                {/* the Mohar layer */}
                <div
                  className="absolute inset-0 rounded-[10px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    backgroundImage: `url(${imgs.layer})`,
                    backgroundSize: '100% 100%',
                    opacity: drop,
                    transform: `translateZ(calc(${gap} * ${lerp(6.4, 5.2, drop) * (1 - close)}))`,
                    outline: drop > 0 && close < 1 ? `2px dashed rgba(190,42,31,${0.6 * (1 - close)})` : 'none',
                  }}
                >
                  <div className="absolute top-[40%] left-0 h-0 w-full" style={{ transformStyle: 'preserve-3d' }}>
                    <Label title={mTitle} text={mText} show={drop * (1 - close)} tone="seal" />
                  </div>
                </div>
              </>
            )}
          </div>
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

        <div className="mx-auto min-h-[5.5rem] max-w-[36ch] rounded-2xl bg-raat px-4 py-3 text-center text-paper shadow-[3px_4px_0_rgba(27,18,54,.2)]" aria-hidden="true">
          <p key={captionKey} className="text-[clamp(1.05rem,2.6vw,1.45rem)] leading-snug font-bold motion-safe:animate-[cap_420ms_cubic-bezier(.2,.8,.2,1)]">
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
