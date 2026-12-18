import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { loadSampleCanvas, loadFileImage } from '../lib/sample.js'
import { applyWatermark, todayDMY } from '../lib/watermark.js'
import { purposeText } from '../lib/purposes.js'
import { COUNTERS, composeCard, verdict, tally } from '../lib/khatra.js'
import { usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import InkStamp from '../components/InkStamp.jsx'

/*
  "Photo ka khatra": the user's photo on the fake namoona card, then the same
  copy is walked past four counters. phase 0: not run yet; 1: run without a
  Mohar (every counter takes it); 2: run with a Mohar (only the counter it was
  meant for takes it). The photo stays in this component's memory only.
*/
function fill(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
}

let cardPromise = null
const sampleCard = () => (cardPromise ??= loadSampleCanvas('front'))

function TiltCard({ src, stamped, date, reduced }) {
  // a small 3D tilt that follows a mouse; touch screens get a still card
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const onMove = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -10, y: ((e.clientX - r.left) / r.width - 0.5) * 12 })
  }
  return (
    <div className="relative mx-auto w-[88%] max-w-md py-4" style={{ perspective: '1100px' }} onPointerMove={onMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <div
        key={stamped ? 's' : 'p'}
        className={`relative transition-transform duration-300 ease-out ${stamped && !reduced ? 'animate-[kh-thump_520ms_cubic-bezier(.2,.8,.2,1)]' : ''}`}
        style={{ transform: `rotateX(${8 + tilt.x}deg) rotateY(${-10 + tilt.y}deg) rotateZ(-2deg)`, transformStyle: 'preserve-3d' }}
      >
        {src ? (
          <img src={src} alt="" className="block w-full rounded-[18px] shadow-[0_24px_40px_-12px_rgba(27,18,54,.45)]" />
        ) : (
          <div className="aspect-[856/540] w-full animate-pulse rounded-[18px] bg-manila-deep" />
        )}
        {stamped && (
          <InkStamp
            sub={date}
            className={`pointer-events-none absolute -top-5 -right-3 h-auto w-24 rotate-[-12deg] sm:w-28 ${reduced ? '' : 'animate-[kh-stamp_480ms_cubic-bezier(.2,.8,.2,1)_both]'}`}
          />
        )}
      </div>
    </div>
  )
}

export default function Khatra({ app }) {
  const { t, lang } = useI18n()
  const reduced = usePrefersReducedMotion()
  const fileRef = useRef(null)
  const [face, setFace] = useState(null)
  const [givenFor, setGivenFor] = useState('hec')
  const [phase, setPhase] = useState(0)
  const [run, setRun] = useState(0)
  const [imgs, setImgs] = useState(null)
  const [err, setErr] = useState('')
  const date = todayDMY()
  const stamped = phase === 2

  // redraw the card whenever the photo, the purpose or the phase changes
  useEffect(() => {
    let alive = true
    sampleCard()
      .then((card) => {
        if (!alive) return
        const plain = composeCard(card, face)
        const shown = stamped ? applyWatermark(plain, { purpose: purposeText(givenFor, lang), date, seed: 7 }) : plain
        const small = document.createElement('canvas')
        small.width = 480
        small.height = Math.round((480 * shown.height) / shown.width)
        small.getContext('2d').drawImage(shown, 0, 0, small.width, small.height)
        setImgs({ main: shown.toDataURL('image/jpeg', 0.88), copy: small.toDataURL('image/jpeg', 0.8) })
      })
      .catch(() => alive && setErr(t('kh_err')))
    return () => {
      alive = false
    }
  }, [face, givenFor, stamped, lang, date, t])

  const onFile = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      setErr('')
      setFace(await loadFileImage(f))
    } catch {
      setErr(t('kh_err'))
    }
  }

  const go = (next) => {
    setPhase(next)
    setRun((n) => n + 1)
  }
  const pick = (k) => {
    setGivenFor(k)
    if (phase) setRun((n) => n + 1)
  }

  const name = (k) => t('kh_c_' + k)
  const { ok, stop } = tally(stamped, givenFor)
  const result = phase === 1 ? fill(t('kh_res_open'), { n: ok, it: name(givenFor) }) : phase === 2 ? fill(t('kh_res_stamped'), { it: name(givenFor), n: stop }) : ''
  const step = reduced ? 0 : 380 // ms between counters

  return (
    <div className="space-y-7">
      <div>
        <p className="w-fit rounded-full bg-seal px-3 py-1 text-sm font-bold text-paper">{t('kh_kicker')}</p>
        <h1 className="display mt-3 text-[clamp(2.1rem,8vw,3.4rem)] text-toner">{t('kh_title')}</h1>
        <p className="mt-2 max-w-[56ch] text-lg text-toner/80">{t('kh_sub')}</p>
      </div>

      <section aria-label={t('kh_card')}>
        <TiltCard src={imgs?.main} stamped={stamped} date={date} reduced={reduced} />
        <div className="mt-2 flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="image/*" capture="user" className="sr-only" onChange={onFile} tabIndex={-1} aria-hidden="true" />
          <button className="btn-primary" onClick={() => fileRef.current?.click()}>
            {face ? t('kh_photo_change') : t('kh_photo')}
          </button>
          {face && (
            <button className="btn-ghost" onClick={() => setFace(null)}>
              {t('kh_photo_remove')}
            </button>
          )}
        </div>
        <p className="mt-2 flex items-start gap-2 text-sm text-toner/75">
          <span aria-hidden="true">🔒</span>
          {t('kh_private')}
        </p>
        {err && (
          <p role="alert" className="mt-2 font-bold text-seal-dark">
            {err}
          </p>
        )}
      </section>

      <section aria-labelledby="kh-for">
        <h2 id="kh-for" className="text-xl font-bold">
          {t('kh_for')}
        </h2>
        <div role="radiogroup" aria-labelledby="kh-for" className="mt-3 flex flex-wrap gap-2">
          {COUNTERS.map((c) => {
            const on = givenFor === c.key
            return (
              <button key={c.key} role="radio" aria-checked={on} onClick={() => pick(c.key)} className={`chip ${on ? 'border-ink bg-ink text-paper' : 'border-ink/25 bg-paper text-ink'}`}>
                {name(c.key)}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="kh-run">
        <h2 id="kh-run" className="text-xl font-bold">
          {t('kh_run_title')}
        </h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COUNTERS.map((c, i) => {
            const v = phase ? verdict(stamped, givenFor, c.key) : null
            const mine = c.key === givenFor
            return (
              <li key={c.key} className={`relative flex min-h-[13.5rem] flex-col overflow-hidden rounded-2xl border-2 bg-paper p-3 ${mine ? 'border-ink' : 'border-toner/15'}`}>
                <div className="flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-ink" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={c.icon} />
                  </svg>
                  <span className="leading-tight font-bold">{name(c.key)}</span>
                </div>
                <p className={`mt-1 text-xs font-bold ${mine ? 'text-ink' : 'text-toner/75'}`}>{mine ? t('kh_mine') : t('kh_not_mine')}</p>
                <div className="relative mt-2 flex-1">
                  {phase > 0 && imgs && (
                    <img
                      key={'c' + run}
                      src={imgs.copy}
                      alt=""
                      className="block w-full rotate-[-3deg] rounded-[4px] shadow-[0_4px_10px_rgba(27,18,54,.25)] motion-safe:animate-[kh-drop_420ms_cubic-bezier(.2,.8,.2,1)_both]"
                      style={{ animationDelay: `${i * step}ms` }}
                    />
                  )}
                  {!phase && <div className="aspect-[856/540] w-full rounded-[4px] border-2 border-dashed border-toner/20" />}
                </div>
                {v && (
                  <p
                    key={'v' + run}
                    className={`mt-2 rounded-lg px-2 py-1 text-center text-sm leading-tight font-bold motion-safe:animate-[kh-stamp_360ms_cubic-bezier(.2,.8,.2,1)_both] ${v === 'stop' ? 'bg-seal-dark text-paper' : mine ? 'bg-tag-soft text-[#17603c]' : 'bg-haldi text-toner'}`}
                    style={{ animationDelay: `${i * step + (reduced ? 0 : 260)}ms` }}
                  >
                    {v === 'stop' ? t('kh_stop') : mine ? t('kh_ok') : t('kh_ok_bad')}
                    {v === 'stop' && <span className="block text-xs font-semibold">{fill(t('kh_stop_why'), { it: name(givenFor) })}</span>}
                  </p>
                )}
              </li>
            )
          })}
        </ul>

        <p aria-live="polite" className={`mt-4 min-h-[3.5rem] text-lg font-bold ${phase === 2 ? 'text-tag' : 'text-seal-dark'}`}>
          {result}
        </p>

        <div className="mt-2 flex flex-wrap gap-2">
          {phase === 0 && (
            <button className="btn-primary" onClick={() => go(1)}>
              {t('kh_go_open')}
            </button>
          )}
          {phase === 1 && (
            <button className="btn-stamp" onClick={() => go(2)}>
              {t('kh_go_stamp')}
            </button>
          )}
          {phase === 2 && (
            <>
              <button
                className="btn-primary"
                onClick={() => {
                  app.setApplication(givenFor)
                  app.go('mohar')
                }}
              >
                {t('kh_cta')}
              </button>
              <button className="btn-ghost" onClick={() => go(0)}>
                {t('kh_again')}
              </button>
            </>
          )}
        </div>
      </section>

      <div className="rounded-xl border-l-4 border-haldi bg-paper p-4">
        <p className="font-bold">{t('honest_title')}</p>
        <p className="mt-1 text-toner/80">{t('kh_note')}</p>
      </div>
    </div>
  )
}
