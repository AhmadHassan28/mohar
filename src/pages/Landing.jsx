import { useI18n } from '../lib/i18n.js'
import BeforeAfter from '../components/BeforeAfter.jsx'
import { GITHUB_URL } from '../config.js'

const PROBLEMS = [
  { key: 'problem1', url: 'https://tribune.com.pk/story/2542999/nadra-issues-new-guidelines-for-cnic-issuance' },
  { key: 'problem2', url: 'https://www.rferl.org/amp/women-identity-theft-sim-cards-south-waziristan/31036366.html' },
  { key: 'problem3', url: 'https://www.connexionfrance.com/article/Practical/Everyday-Life/This-online-tool-helps-you-guard-against-identity-theft-in-France' },
]

export default function Landing({ app }) {
  const { t } = useI18n()
  const trySample = () => {
    app.setApplication('hec')
    app.setPendingSample(true)
    app.go('mohar')
  }
  return (
    <div className="space-y-8">
      <section className="pt-2">
        <h1 className="text-3xl leading-tight font-extrabold text-brand sm:text-4xl">{t('hero_title')}</h1>
        <p className="mt-3 text-lg text-black/75">{t('hero_sub')}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-md">
          <button className="btn-primary" onClick={() => app.go('home')}>
            {t('start')}
          </button>
          <button className="btn-stamp" onClick={trySample}>
            {t('try_sample')}
          </button>
        </div>
        <div className="mt-6">
          <BeforeAfter />
        </div>
      </section>

      <section aria-labelledby="problem-h">
        <h2 id="problem-h" className="mb-3 text-xl font-bold">
          {t('problem_title')}
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {PROBLEMS.map((p, i) => (
            <li key={p.key} className="card flex flex-col">
              <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-stamp-soft font-bold text-stamp">{i + 1}</span>
              <p className="flex-1">{t(p.key)}</p>
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand underline">
                {t('source')} ↗
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="card border-brand/20 bg-brand-soft" aria-labelledby="privacy-h">
        <h2 id="privacy-h" className="mb-2 text-xl font-bold text-brand">
          🔒 {t('privacy_title')}
        </h2>
        <ul className="space-y-1.5">
          {t('privacy_items').map((s) => (
            <li key={s} className="flex gap-2">
              <span className="text-brand" aria-hidden="true">✓</span>
              {s}
            </li>
          ))}
        </ul>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand underline">
          {t('github')} ↗
        </a>
      </section>

      <section className="card border-stamp/20" aria-labelledby="honest-h">
        <h2 id="honest-h" className="mb-2 text-xl font-bold text-stamp">
          {t('honest_title')}
        </h2>
        <p>{t('honest_text')}</p>
      </section>

      <footer className="pb-4 text-center text-sm text-black/60">{t('footer_built')}</footer>
    </div>
  )
}
