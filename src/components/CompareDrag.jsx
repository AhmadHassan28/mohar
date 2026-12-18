import { useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useSampleImages } from '../hooks/useSampleImages.js'

/*
  Before/after: drag the divider across the card. A transparent native range
  input covers the picture, so touch-drag, mouse-drag and arrow keys all work
  and screen readers announce the value.
*/
export default function CompareDrag() {
  const { t } = useI18n()
  const imgs = useSampleImages()
  const [pos, setPos] = useState(38)
  return (
    <section className="bg-ink py-20 text-paper" aria-labelledby="ba-h">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-[1fr_1.3fr] sm:items-center sm:px-16">
        <div>
          <h2 id="ba-h" className="display text-[clamp(2.2rem,6vw,4.4rem)]">
            {t('ba_title')}
          </h2>
          <p className="mt-4 max-w-[42ch] text-lg text-paper/85">{t('ba_text')}</p>
        </div>
        <div className="relative">
          <div className="relative aspect-[856/540] w-full overflow-hidden rounded-[14px] bg-paper shadow-[6px_8px_0_var(--color-ink-deep)]">
            {imgs && (
              <>
                <img src={imgs.stamped} alt="" className="absolute inset-0 h-full w-full" draggable="false" />
                <img src={imgs.plain} alt="" className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} draggable="false" />
              </>
            )}
            <span className="absolute top-3 left-3 rounded-full bg-raat px-3 py-1 text-sm font-bold" style={{ opacity: pos > 18 ? 1 : 0 }}>
              {t('ba_plain')}
            </span>
            <span className="absolute top-3 right-3 rounded-full bg-seal px-3 py-1 text-sm font-bold" style={{ opacity: pos < 82 ? 1 : 0 }}>
              {t('ba_stamped')}
            </span>
            <div className="pointer-events-none absolute inset-y-0 w-1 bg-paper" style={{ left: `calc(${pos}% - 2px)` }}>
              <span className="handle absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-raat bg-paper text-raat shadow-lg">
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                  <path d="m9 6-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={pos}
              onChange={(e) => setPos(+e.target.value)}
              aria-label={t('slider_label')}
              className="compare-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
