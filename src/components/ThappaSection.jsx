import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { useSampleImages } from '../hooks/useSampleImages.js'
import { beatAt, canRender3D } from '../lib/stamp3d.js'
import InkStamp from './InkStamp.jsx'

// three.js only downloads when this section comes near the screen, and only
// on devices that can draw it. It is still precached, so it works offline.
const Stamp3DScene = lazy(() => import('./stamp3d/Stamp3DScene.jsx'))

class Fallback extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** The 2D version: what phones without WebGL (or with reduced motion) see. */
function Flat({ imgs, done }) {
  return (
    <div className="relative mx-auto mt-8 w-[min(84vw,520px)]">
      {imgs && <img src={done ? imgs.stamped : imgs.plain} alt="" className="w-full rounded-[12px] shadow-[0_14px_40px_rgba(27,18,54,.25)]" />}
      <InkStamp color="#3D22B3" className="absolute top-[8%] left-[38%] h-auto w-[46%] -rotate-12 opacity-90" />
    </div>
  )
}

export default function ThappaSection() {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const imgs = useSampleImages()
  const [ref, raw] = useScrollProgress('pinned')
  const [can3D] = useState(() => typeof window !== 'undefined' && canRender3D(window))
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !can3D) return
    // start well before the section arrives, in an idle moment, so the
    // one-time setup (download, shaders, lighting) happens while you read
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200))
    const io = new IntersectionObserver(([e]) => e.isIntersecting && idle(() => setNear(true)), { rootMargin: '250% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, can3D])

  const steps = t('th_steps')
  const flat = reduced || !can3D
  const p = flat ? 1 : raw
  const beat = beatAt(p)

  if (flat) {
    return (
      <section className="bg-manila px-4 py-20 sm:px-16" aria-labelledby="th-h">
        <h2 id="th-h" className="display mx-auto max-w-6xl text-[clamp(2.2rem,7vw,5rem)]">
          {t('th_title')}
        </h2>
        <Flat imgs={imgs} done />
        <p className="mx-auto mt-8 max-w-[40ch] text-center text-lg font-bold">{steps[steps.length - 1]}</p>
      </section>
    )
  }

  return (
    <section ref={ref} className="relative bg-manila" style={{ height: '300svh' }} aria-labelledby="th-h">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-4 pt-20 pb-24 sm:px-16 short:pt-12 short:pb-12">
        <h2 id="th-h" className="display relative z-10 mx-auto max-w-6xl shrink-0 self-stretch text-[clamp(2.2rem,7vw,5rem)] short:text-[2rem]">
          {t('th_title')}
        </h2>
        <div className="absolute inset-0">
          {near && imgs && (
            <Fallback fallback={<Flat imgs={imgs} done={p > 0.66} />}>
              <Suspense fallback={<Flat imgs={imgs} done={p > 0.66} />}>
                <Stamp3DScene p={p} imgs={imgs} />
              </Suspense>
            </Fallback>
          )}
        </div>
        <div className="relative z-10 mt-auto">
          <div className="mx-auto max-w-[34ch] rounded-2xl bg-raat px-4 pt-2.5 pb-3 text-center text-paper shadow-[3px_4px_0_rgba(27,18,54,.2)]" aria-hidden="true">
            <span className="mb-1.5 flex justify-center gap-1.5">
              {steps.map((_, k) => (
                <span key={k} className={`h-1.5 rounded-full transition-all duration-300 ${k === beat ? 'w-6 bg-haldi' : k < beat ? 'w-1.5 bg-paper/70' : 'w-1.5 bg-paper/25'}`} />
              ))}
            </span>
            <p key={beat} className="text-[clamp(1.05rem,2.6vw,1.45rem)] leading-snug short:text-sm font-bold motion-safe:animate-[cap_420ms_cubic-bezier(.2,.8,.2,1)]">
              {steps[beat]}
            </p>
          </div>
          <p className="sr-only" aria-live="polite">
            {steps[beat]}
          </p>
        </div>
      </div>
    </section>
  )
}
