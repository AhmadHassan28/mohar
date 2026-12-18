import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { useSampleImages } from '../hooks/useSampleImages.js'
import { seg, lerp, easeOut, easeIn } from '../lib/scroll.js'

/*
  Hero: the headline sits in the middle of a spiral of photostat copies of
  the same card — "who has a copy of your CNIC today?" answered visually.
  Scrolling (pinned, p = 0..1):
    0.00–0.45  the spiral turns and opens up; captions 1 and 2
    0.42–0.62  one copy turns red and comes forward: a SIM in your name
    0.66–0.95  every copy is pulled back into the middle and disappears
*/
const N = 22
const SIM = 13

function spiralPoint(i, turn, open) {
  const t = i / (N - 1)
  const a = -Math.PI / 2 + t * Math.PI * 2.6 + turn
  const r = lerp(0.34, 1, t) * open
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, a, t }
}

export default function SpiralHero() {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const imgs = useSampleImages()
  const [ref, raw] = useScrollProgress('pinned')
  const p = reduced ? 0.3 : raw
  // one-time entrance: copies fly out of the middle after the image is ready
  const [born, setBorn] = useState(reduced)
  const [settled, setSettled] = useState(reduced)
  useEffect(() => {
    if (!imgs || born) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setBorn(true)))
    const done = setTimeout(() => setSettled(true), 1700)
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(done)
    }
  }, [imgs, born])

  const turn = lerp(0, Math.PI * 0.55, easeOut(seg(p, 0, 0.6)))
  const gather = easeIn(seg(p, 0.66, 0.92))
  const open = lerp(lerp(0.92, 1.06, seg(p, 0, 0.45)), 0, gather)
  const sim = seg(p, 0.42, 0.52) * (1 - seg(p, 0.62, 0.7))
  const titleOut = seg(p, 0.7, 0.9)
  const step = p < 0.12 ? -1 : p < 0.27 ? 0 : p < 0.42 ? 1 : p < 0.66 ? 2 : 3
  const caption = step < 0 ? '' : t(['story_c1', 'story_c2', 'story_c3', 'story_c4'][step])

  return (
    <section ref={ref} className="relative" style={{ height: reduced ? 'auto' : '300svh' }} aria-labelledby="story-h">
      <div className={`${reduced ? 'relative py-24' : 'sticky top-0 h-[100svh]'} overflow-hidden`}>
        {/* the spiral: an ellipse that fits the screen in both orientations */}
        <div className="absolute inset-x-0 top-[52%] mx-auto h-0 w-0" aria-hidden="true">
          {imgs &&
            Array.from({ length: N }, (_, i) => {
              const { x, y, a, t: k } = spiralPoint(i, turn, born ? open : 0)
              const isSim = i === SIM
              const big = isSim ? sim : 0
              const scale = lerp(0.55, 1.05, k) * (1 + big * 1.1) * (1 - gather * 0.6)
              const rot = (a * 180) / Math.PI + 90 + (i % 3) * 7 - 7
              return (
                <div
                  key={i}
                  className="absolute top-0 left-0 w-[clamp(64px,17vw,150px)]"
                  style={{
                    transform: `translate(-50%,-50%) translate(calc(${x} * min(46vw, 620px)), calc(${y} * min(40svh, 380px))) rotate(${lerp(rot, -6, big)}deg) scale(${scale})`,
                    transition: settled ? 'none' : `transform 900ms cubic-bezier(.2,.8,.2,1) ${i * 28}ms`,
                    zIndex: big > 0.02 ? 30 : 1,
                    opacity: 1 - seg(p, 0.85, 0.95),
                  }}
                >
                  <img src={imgs.copy} alt="" draggable="false" className="block w-full rounded-[4px] shadow-[0_4px_12px_rgba(27,18,54,.22)]" />
                  {isSim && (
                    <>
                      <span className="absolute inset-0 rounded-[4px] bg-seal mix-blend-multiply" style={{ opacity: big * 0.75 }} />
                      <span
                        className="absolute -bottom-6 left-1/2 rounded-full bg-seal px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-paper"
                        style={{ opacity: big, transform: `translateX(-50%) scale(${1 / Math.max(scale, 0.6)})` }}
                      >
                        {t('story_sim')}
                      </span>
                    </>
                  )}
                </div>
              )
            })}
        </div>

        {/* headline: a paper label in the eye of the spiral */}
        <div className="absolute inset-x-0 top-[52%] z-20 mx-auto w-fit max-w-[min(86vw,760px)] -translate-y-1/2 px-2 text-center" style={{ opacity: 1 - titleOut, transform: `translateY(-50%) scale(${1 - titleOut * 0.08})` }}>
          <p className="mx-auto w-fit rounded-full bg-ink px-3 py-1 text-sm font-bold text-paper">{t('story_hero_kicker')}</p>
          <h1 id="story-h" className="display mt-3 bg-manila/90 px-2 text-[clamp(2.5rem,8.4vw,6.6rem)] leading-[0.92] short:text-[2.4rem] text-toner [box-decoration-break:clone]">
            {t('story_hero')}
          </h1>
          <p className="mt-3 flex items-center justify-center gap-2 font-bold text-ink" style={{ opacity: 1 - seg(p, 0.02, 0.1) }}>
            <svg viewBox="0 0 24 24" className="h-5 w-5 motion-safe:animate-bounce" aria-hidden="true">
              <path d="M12 4v14m0 0-6-6m6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t('story_hero_sub')}
          </p>
        </div>

        {/* captions: a strip near the bottom, above the tab bar */}
        {!reduced && (
          <div className="absolute inset-x-0 bottom-24 z-30 px-4 sm:bottom-10 short:bottom-12">
            <div
              className="mx-auto max-w-[34ch] rounded-2xl bg-raat px-4 pt-2.5 pb-3 text-center text-paper shadow-[3px_4px_0_rgba(27,18,54,.2)] transition-opacity duration-300"
              style={{ opacity: caption ? 1 : 0 }}
              aria-hidden="true"
            >
              <span className="mb-1.5 flex justify-center gap-1.5">
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className={`h-1.5 rounded-full transition-all duration-300 ${k === step ? 'w-6 bg-haldi' : k < step ? 'w-1.5 bg-paper/70' : 'w-1.5 bg-paper/25'}`} />
                ))}
              </span>
              <p key={caption} className="text-[clamp(1.05rem,2.6vw,1.45rem)] short:text-sm leading-snug font-bold motion-safe:animate-[cap_420ms_cubic-bezier(.2,.8,.2,1)]">
                {caption}
              </p>
            </div>
            <p className="sr-only" aria-live="polite">
              {caption}
            </p>
          </div>
        )}
        {reduced && (
          <ol className="relative z-20 mx-auto mt-[38svh] max-w-xl list-decimal space-y-2 rounded-2xl bg-paper p-5 ps-10 text-lg">
            {['story_c1', 'story_c2', 'story_c3', 'story_c4'].map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
