import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { useSampleImages } from '../hooks/useSampleImages.js'
import { seg, lerp, easeOut, easeIn, chapterAt } from '../lib/scroll.js'
import InkStamp from './InkStamp.jsx'

/*
  "Ek copy ka safar" — one pinned photocopy whose story is told by scrolling.
  p = 0..1 through a tall section; the card stays put (position: sticky)
  while these windows of p drive what happens:

    0.00–0.10  title fades away
    0.12–0.26  photostat: 1 copy fans out into 5
    0.30–0.46  copies fly off to bank, SIM shop, landlord, job office
    0.50–0.62  the SIM-shop copy turns red
    0.64–0.76  copies come back and disappear
    0.78–0.86  the red stamp comes down (eased in — it accelerates)
    0.86–0.96  impact: watermark spreads across the card, stamp lifts
*/
const STARTS = [0, 0.12, 0.3, 0.5, 0.64, 0.86]
// where each extra copy flies to, as % of the card size (x, y).
// Phones: two rows in the empty space above the card. Wide screens: around it.
const DEST_NARROW = [
  [-44, -158],
  [0, -158],
  [44, -158],
  [-27, -82],
  [27, -82],
]
const DEST_WIDE = [
  [-62, -112],
  [66, -108],
  [72, 96],
  [-58, 100],
  [6, -150],
]
const SCALE = { narrow: 0.4, wide: 0.42 }

function useNarrow() {
  const q = '(max-width: 639px)'
  const [narrow, setNarrow] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

function Copy({ src, i, p, label, simLabel, narrow }) {
  const fan = easeOut(seg(p, 0.12, 0.26))
  const fly = easeOut(seg(p, 0.3, 0.46))
  const back = easeOut(seg(p, 0.64, 0.76))
  const k = i - 2
  const [dx, dy] = (narrow ? DEST_NARROW : DEST_WIDE)[i]
  const x = lerp(k * 7 * fan, dx, fly) * (1 - back)
  const y = lerp(-i * 2.5 * fan, dy, fly) * (1 - back)
  const r = lerp(k * 5 * fan, k * 4, fly) * (1 - back)
  const s = lerp(1, narrow ? SCALE.narrow : SCALE.wide, fly * (1 - back))
  const show = seg(p, 0.12, 0.15) * (1 - back)
  const isSim = i === 2
  const red = isSim ? seg(p, 0.5, 0.55) * (1 - seg(p, 0.62, 0.68)) : 0
  const tag = fly * (1 - back)
  return (
    <div
      className="absolute inset-0"
      style={{ transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${s})`, opacity: show, zIndex: 5 - i }}
      aria-hidden="true"
    >
      <img src={src} alt="" className="h-full w-full rounded-[10px] shadow-[0_8px_24px_rgba(28,27,34,.25)] grayscale-[.85] contrast-125" draggable="false" />
      <div className="absolute inset-0 rounded-[10px] bg-seal mix-blend-multiply" style={{ opacity: red * 0.55 }} />
      <span
        className="absolute -bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-toner px-3 py-1 text-sm font-bold whitespace-nowrap text-paper"
        style={{ opacity: tag, transform: `translateX(-50%) scale(${1 / Math.max(s, 0.5)})` }}
      >
        {isSim && red > 0.3 ? simLabel : label}
      </span>
    </div>
  )
}

function Rail({ active, total, label }) {
  return (
    <ol aria-label={label} className="absolute top-1/2 left-2 flex -translate-y-1/2 flex-col items-center gap-0 sm:left-6">
      {Array.from({ length: total }, (_, i) => (
        <li key={i} className="flex flex-col items-center">
          {i > 0 && <span className={`h-6 w-0.5 ${i <= active ? 'bg-ink' : 'bg-toner/20'}`} />}
          <span
            aria-current={i === active ? 'step' : undefined}
            className={`block h-3 w-3 rounded-full border-2 transition-colors ${i <= active ? 'border-ink bg-ink' : 'border-toner/30 bg-manila'}`}
          />
        </li>
      ))}
    </ol>
  )
}

export default function StoryStage({ onStart, onSample }) {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const narrow = useNarrow()
  const imgs = useSampleImages()
  const [ref, rawP] = useScrollProgress('pinned')
  const p = reduced ? 1 : rawP
  const ch = chapterAt(p, STARTS)
  const captions = ['', t('story_c1'), t('story_c2'), t('story_c3'), t('story_c4'), t('story_c5')]
  const dest = t('story_dest')

  // the stamp: falls (eased in), hits at 0.86, lifts away by 0.94
  const fall = easeIn(seg(p, 0.78, 0.86))
  const lift = easeOut(seg(p, 0.88, 0.95))
  const stampY = lerp(-150, 0, fall) - 170 * lift
  const stampOpacity = seg(p, 0.76, 0.8) * (1 - lift)
  const impact = seg(p, 0.855, 0.87) * (1 - seg(p, 0.87, 0.9)) // 0→1→0 around the hit
  const reveal = easeOut(seg(p, 0.86, 0.96))
  const titleOut = seg(p, 0.02, 0.1)

  if (reduced) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10" aria-labelledby="story-h">
        <h1 id="story-h" className="display text-5xl text-toner sm:text-7xl">
          {t('story_hero')}
        </h1>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <ol className="list-decimal space-y-3 ps-5 text-lg">
            {captions.slice(1).map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
          {imgs && <img src={imgs.stamped} alt={t('after')} className="w-full rounded-xl shadow-lg" />}
        </div>
        <Ctas onStart={onStart} onSample={onSample} t={t} />
      </section>
    )
  }

  return (
    <section ref={ref} className="relative" style={{ height: '560svh' }} aria-labelledby="story-h">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-20 pb-24 sm:pb-10">
        <Rail active={ch} total={STARTS.length} label={t('story_progress')} />

        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-rows-[auto_1fr_auto] gap-4 px-8 sm:grid-cols-[1fr_1.1fr] sm:grid-rows-1 sm:items-center sm:px-16">
          {/* Title — the hero, fades as the story starts */}
          <div className="relative sm:row-start-1" style={{ minHeight: '1px' }}>
            <div style={{ opacity: 1 - titleOut, transform: `translateY(${-30 * titleOut}px)` }} aria-hidden={titleOut > 0.9}>
              <p className="text-base font-bold text-toner/70">{t('story_hero_kicker')}</p>
              <h1 id="story-h" className="display mt-2 text-[clamp(2.6rem,9vw,6.4rem)] text-toner">
                {t('story_hero')}
              </h1>
              <p className="mt-3 flex items-center gap-2 font-bold text-ink">
                <svg viewBox="0 0 24 24" className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true">
                  <path d="M12 4v14m0 0-6-6m6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('story_hero_sub')}
              </p>
            </div>
            {/* Captions sit in the same spot on desktop */}
            <div className="pointer-events-none absolute inset-0 hidden flex-col justify-center sm:flex">
              <Caption text={captions[ch]} show={ch > 0} />
              {p > 0.93 && (
                <div className="pointer-events-auto motion-safe:animate-[cap_400ms_ease-out]">
                  <Ctas onStart={onStart} onSample={onSample} t={t} />
                </div>
              )}
            </div>
          </div>

          {/* The card + copies + stamp */}
          <div className="relative flex items-center justify-center">
            <div
              className="relative w-[min(72vw,400px)]"
              style={{ aspectRatio: '856 / 540', transform: impact ? `translate(${impact * 3}px, ${impact * -2}px)` : undefined }}
            >
              {imgs &&
                dest.map((label, i) => <Copy key={i} i={i} p={p} narrow={narrow} src={imgs.plain} label={label} simLabel={t('story_sim')} />)}
              {/* the original */}
              <div className="absolute inset-0 z-10 rounded-[10px] bg-paper shadow-[0_14px_40px_rgba(28,27,34,.28)]">
                {imgs ? (
                  <>
                    <img src={imgs.plain} alt={t('before')} className="absolute inset-0 h-full w-full rounded-[10px]" draggable="false" />
                    <img
                      src={imgs.stamped}
                      alt={reveal > 0.5 ? t('after') : ''}
                      className="absolute inset-0 h-full w-full rounded-[10px]"
                      style={{ clipPath: `circle(${reveal * 120}% at 50% 50%)` }}
                      draggable="false"
                    />
                  </>
                ) : (
                  <div className="h-full w-full animate-pulse rounded-[10px] bg-manila-deep" />
                )}
              </div>
              {/* ink ring that spreads at impact */}
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 z-20 aspect-square w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-seal"
                style={{ opacity: impact * 0.6, transform: `translate(-50%,-50%) scale(${1 + reveal * 1.4})` }}
                aria-hidden="true"
              />
              {/* the stamp */}
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 z-30 w-[46%]"
                style={{ opacity: stampOpacity, transform: `translate(-50%, calc(-50% + ${stampY}%)) rotate(-12deg) scale(${lerp(1.25, 1, fall)})` }}
                aria-hidden="true"
              >
                <InkStamp className="h-auto w-full drop-shadow-[0_10px_14px_rgba(28,27,34,.25)]" />
              </div>
            </div>
          </div>

          {/* Captions on mobile */}
          <div className="min-h-[7.5rem] sm:hidden">
            <Caption text={captions[ch]} show={ch > 0} />
            {p > 0.93 && (
              <div className="motion-safe:animate-[cap_400ms_ease-out] [&>div]:mt-3">
                <Ctas onStart={onStart} onSample={onSample} t={t} />
              </div>
            )}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {captions[ch]}
        </p>
      </div>
    </section>
  )
}

function Caption({ text, show }) {
  return (
    <p
      key={text}
      className="max-w-[28ch] text-[clamp(1.25rem,3.2vw,2rem)] leading-snug font-bold text-toner transition-opacity duration-300 motion-safe:animate-[cap_400ms_ease-out]"
      style={{ opacity: show ? 1 : 0 }}
    >
      {text}
    </p>
  )
}

export function Ctas({ onStart, onSample, t }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button className="btn-primary" onClick={onStart}>
        {t('start')}
      </button>
      <button className="btn-ghost" onClick={onSample}>
        {t('try_sample')}
      </button>
    </div>
  )
}
