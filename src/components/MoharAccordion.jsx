import { useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { getApplication } from '../lib/purposes.js'
import { todayDMY } from '../lib/watermark.js'

/*
  Image accordion spelling M-O-H-A-R: one panel per errand. The open panel
  stretches and shows the exact stamp text; the rest squeeze to a letter.
  Until someone taps, the open panel follows the scroll.
*/
const PANELS = [
  { letter: 'M', key: 'visa', bg: 'bg-ink', fg: 'text-paper' },
  { letter: 'O', key: 'hec', bg: 'bg-raat', fg: 'text-paper' },
  { letter: 'H', key: 'job', bg: 'bg-seal', fg: 'text-paper' },
  { letter: 'A', key: 'bank', bg: 'bg-haldi', fg: 'text-toner' },
  { letter: 'R', key: 'rent', bg: 'bg-ink-soft', fg: 'text-ink' },
]

export default function MoharAccordion({ onPick }) {
  const { t, lang } = useI18n()
  const reduced = usePrefersReducedMotion()
  const [ref, p] = useScrollProgress('view')
  const [picked, setPicked] = useState(null)
  const fromScroll = Math.min(PANELS.length - 1, Math.max(0, Math.floor((p - 0.3) / 0.075)))
  const open = picked ?? (reduced ? 1 : fromScroll)
  const names = t('acc_names')
  const date = todayDMY()

  return (
    <section ref={ref} className="py-20" aria-labelledby="acc-h">
      <div className="mx-auto max-w-6xl px-4 sm:px-16">
        <h2 id="acc-h" className="display text-[clamp(2.2rem,6vw,4.4rem)]">
          {t('acc_title')}
        </h2>
        <p className="mt-3 max-w-[48ch] text-lg">{t('acc_text')}</p>

        <div role="tablist" aria-label={t('acc_title')} className="mt-8 flex h-[min(62svh,520px)] gap-1.5 sm:gap-2">
          {PANELS.map((pn, i) => {
            const on = i === open
            const app = getApplication(pn.key)
            return (
              <div
                key={pn.key}
                className={`relative min-w-0 overflow-hidden rounded-[14px] ${pn.bg} ${pn.fg} transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none`}
                style={{ flexGrow: on ? 6 : 1, flexBasis: 0 }}
                onMouseEnter={() => setPicked(i)}
              >
                <button
                  role="tab"
                  aria-selected={on}
                  aria-controls={`acc-${pn.key}`}
                  id={`acc-tab-${pn.key}`}
                  onClick={() => setPicked(i)}
                  className="absolute inset-0 z-10 rounded-[14px]"
                >
                  <span className="sr-only">{names[pn.key]}</span>
                </button>
                <span
                  aria-hidden="true"
                  className="display-wide absolute bottom-1 left-1/2 -translate-x-1/2 leading-none transition-[font-size] duration-500 motion-reduce:transition-none"
                  style={{ fontSize: on ? 'clamp(6rem, 24vw, 15rem)' : 'clamp(2rem, 7vw, 4.6rem)' }}
                >
                  {pn.letter}
                </span>
                <div
                  id={`acc-${pn.key}`}
                  role="tabpanel"
                  aria-labelledby={`acc-tab-${pn.key}`}
                  hidden={!on}
                  className="relative z-20 flex h-full w-full min-w-[190px] flex-col p-4 sm:p-6"
                >
                  <p className="display text-[clamp(1.8rem,6vw,3rem)] leading-none">{names[pn.key]}</p>
                  <p className="mt-3 w-fit -rotate-2 rounded-md border-[3px] border-current px-2 py-1 text-[clamp(.8rem,2.8vw,1.05rem)] font-bold">
                    {lang === 'en' ? app.en : app.ur} • {date}
                  </p>
                  <button className="pointer-events-auto mt-4 min-h-11 w-fit rounded-full bg-paper px-4 py-2 text-sm font-bold text-toner shadow-[0_3px_0_rgba(0,0,0,.25)]" onClick={() => onPick(pn.key)}>
                    {t('acc_go')}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-sm text-toner/65">{t('acc_hint')}</p>
      </div>
    </section>
  )
}
