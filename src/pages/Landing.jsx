import { useI18n } from '../lib/i18n.js'
import { useScrollProgress, usePrefersReducedMotion } from '../hooks/useScrollProgress.js'
import { seg, lerp } from '../lib/scroll.js'
import { compareNames } from '../lib/names.js'
import SpiralHero from '../components/SpiralHero.jsx'
import ExplodedCard from '../components/ExplodedCard.jsx'
import ThappaSection from '../components/ThappaSection.jsx'
import CompareDrag from '../components/CompareDrag.jsx'
import MoharAccordion from '../components/MoharAccordion.jsx'
import InkButton from '../components/InkButton.jsx'
import InkStamp from '../components/InkStamp.jsx'
import ScoreRing, { SEVERITY_CLASS } from '../components/ScoreRing.jsx'
import { GITHUB_URL } from '../config.js'

const PROBLEMS = [
  { key: 'problem1', url: 'https://tribune.com.pk/story/2542999/nadra-issues-new-guidelines-for-cnic-issuance' },
  { key: 'problem2', url: 'https://www.rferl.org/amp/women-identity-theft-sim-cards-south-waziristan/31036366.html' },
  { key: 'problem3', url: 'https://www.connexionfrance.com/article/Practical/Everyday-Life/This-online-tool-helps-you-guard-against-identity-theft-in-France' },
]

const NAME_ROWS = [
  { doc: 'CNIC', name: 'Muhammad Ali Khan' },
  { doc: 'Matric', name: 'Mohd Ali' },
  { doc: 'Degree', name: 'Ali Khan' },
]

/* Tokens colour in one by one as the section scrolls through the screen. */
function NameChapter() {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const [ref, raw] = useScrollProgress('view')
  const p = reduced ? 1 : raw
  const rows = NAME_ROWS.map((r, i) => (i === 0 ? { ...r, tokens: compareNames(r.name, r.name).tokens } : { ...r, ...compareNames(NAME_ROWS[0].name, r.name) }))
  let n = 0
  const score = Math.round(lerp(100, Math.min(...rows.slice(1).map((r) => r.score)), seg(p, 0.35, 0.6)))
  return (
    <section ref={ref} className="mx-auto max-w-6xl px-4 py-20 sm:px-16" aria-labelledby="name-h">
      <div className="grid gap-10 sm:grid-cols-[1fr_1.1fr] sm:items-center">
        <div>
          <h2 id="name-h" className="display text-[clamp(2.2rem,6vw,4.4rem)]">
            {t('name_title')}
          </h2>
          <p className="mt-4 max-w-[46ch] text-lg">{t('name_text')}</p>
        </div>
        <div className="card relative p-5">
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={r.doc} className="flex flex-wrap items-center gap-2">
                <span className="w-16 shrink-0 text-sm font-bold text-toner/60">{r.doc}</span>
                {r.tokens.map((tk, j) => {
                  const on = p > 0.3 + n++ * 0.025
                  return (
                    <span
                      key={j}
                      className={`rounded-md border-2 px-2 py-0.5 font-bold transition-colors duration-300 ${on ? SEVERITY_CLASS[tk.severity] : 'border-toner/15 bg-white text-toner'}`}
                    >
                      {tk.text}
                    </span>
                  )
                })}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-4 border-t-2 border-dashed border-toner/15 pt-4">
            <ScoreRing score={score} size={88} />
            <p className="font-bold">{t(score >= 90 ? 'nc_verdict_green' : 'nc_verdict_yellow')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* The register: each row is "written" as you scroll past it. */
function DiaryChapter() {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const [ref, raw] = useScrollProgress('view')
  const p = reduced ? 1 : raw
  const rows = t('diary_rows')
  return (
    <section ref={ref} className="bg-raat py-20 text-paper" aria-labelledby="diary-h">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:grid-cols-[1fr_1.1fr] sm:items-center sm:px-16">
        <div>
          <h2 id="diary-h" className="display text-[clamp(2.2rem,6vw,4.4rem)]">
            {t('diary_title')}
          </h2>
          <p className="mt-4 max-w-[46ch] text-lg text-paper/85">{t('diary_text')}</p>
        </div>
        <div className="rounded-[14px] bg-paper p-5 text-toner" style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 47px, rgba(61,34,179,.16) 47px 48px)' }}>
          <table className="w-full text-left">
            <caption className="sr-only">{t('di_title')}</caption>
            <tbody>
              {rows.map(([d, what, who], i) => {
                const w = seg(p, 0.28 + i * 0.07, 0.36 + i * 0.07)
                return (
                  <tr key={i} className="h-12 align-middle" style={{ clipPath: `inset(0 ${100 - w * 100}% 0 0)` }}>
                    <td className="w-20 pr-2 font-bold text-ink">{d}</td>
                    <td className="pr-2 font-bold">{what}</td>
                    <td className="text-toner/70">{who}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default function Landing({ app }) {
  const { t } = useI18n()
  const start = () => app.go('home')
  const trySample = () => {
    app.setApplication('hec')
    app.setPendingSample(true)
    app.go('mohar')
  }
  const pick = (key) => {
    app.setApplication(key)
    app.go('mohar')
  }
  return (
    <div>
      <SpiralHero />
      <ExplodedCard />
      <ThappaSection />
      <MoharAccordion onPick={pick} />
      <CompareDrag />

      <section className="bg-seal-soft px-4 py-16 sm:px-16" aria-labelledby="kh-entry-h">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-[46ch]">
            <h2 id="kh-entry-h" className="display text-[clamp(2rem,6vw,3.6rem)] text-toner">
              {t('kh_entry_title')}
            </h2>
            <p className="mt-2 text-lg text-toner/80">{t('kh_entry_text')}</p>
          </div>
          <button className="btn-stamp shrink-0 px-6" onClick={() => app.go('khatra')}>
            {t('kh_entry_btn')}
          </button>
        </div>
      </section>
      <NameChapter />
      <DiaryChapter />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-16" aria-labelledby="private-h">
        <div className="grid gap-10 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="mx-auto w-40 sm:w-56">
            <InkStamp color="#1F7A4D" ring="SIRF IS PHONE MEIN • NO UPLOAD • " center="OFFLINE" sub="" title={t('private_title')} className="h-auto w-full -rotate-6" />
          </div>
          <div>
            <h2 id="private-h" className="display text-[clamp(2.2rem,6vw,4.4rem)]">
              {t('private_title')}
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg">{t('private_text')}</p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {t('privacy_items').map((s) => (
                <li key={s} className="flex gap-2 font-bold">
                  <span className="text-tag" aria-hidden="true">✓</span>
                  {s}
                </li>
              ))}
            </ul>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center font-bold text-ink underline underline-offset-4">
              {t('github')}
            </a>
          </div>
        </div>
      </section>

      <section className="border-y-2 border-dashed border-toner/20 bg-manila-deep/40 py-16" aria-labelledby="problem-h">
        <div className="mx-auto max-w-6xl px-4 sm:px-16">
          <h2 id="problem-h" className="display text-[clamp(2rem,5vw,3.4rem)]">
            {t('problem_title')}
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {PROBLEMS.map((p) => (
              <li key={p.key} className="card flex flex-col">
                <p className="flex-1 text-lg">{t(p.key)}</p>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-bold text-ink underline underline-offset-4">
                  {t('source')}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-8 max-w-[60ch] border-l-4 border-seal pl-4">
            <h3 className="text-xl font-bold text-seal-dark">{t('honest_title')}</h3>
            <p className="mt-1 text-lg">{t('honest_text')}</p>
          </div>
        </div>
      </section>

      <section className="bg-ink px-4 pt-24 pb-36 text-center text-paper sm:px-16" aria-labelledby="cta-h">
        <InkStamp color="#FFFAF1" className="mx-auto h-auto w-28 rotate-[-10deg]" />
        <h2 id="cta-h" className="display mx-auto mt-6 max-w-[16ch] text-[clamp(2.4rem,7vw,5rem)]">
          {t('cta_title')}
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <InkButton ink="#FFFAF1" className="btn bg-paper px-6 text-ink" onClick={start}>
            {t('start')}
          </InkButton>
          <button className="btn border-2 border-paper text-paper" onClick={trySample}>
            {t('try_sample')}
          </button>
        </div>
        <p className="mx-auto mt-10 max-w-[40ch] text-paper/85">{t('signoff')}</p>
        <p className="mt-6 text-sm text-paper/70">{t('footer_built')}</p>
      </section>
    </div>
  )
}
