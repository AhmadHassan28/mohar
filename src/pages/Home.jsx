import { useI18n } from '../lib/i18n.js'
import AppChips from '../components/AppChips.jsx'
import { getApplication } from '../lib/purposes.js'
import { makeRows } from './NameCheck.jsx'

export default function Home({ app }) {
  const { t } = useI18n()
  const pick = (key) => {
    app.setApplication(key)
    app.setNameRows(makeRows(getApplication(key).docs))
  }
  const chosen = app.application
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand">{t('home_title')}</h1>
        <p className="mt-1 text-black/70">{t('home_sub')}</p>
      </div>
      <AppChips value={chosen} onChange={pick} label={t('home_title')} />

      {!chosen && <p className="rounded-xl border border-dashed border-brand/30 p-4 text-center text-black/60">{t('home_pick_first')}</p>}

      {chosen && (
        <ol className="space-y-3">
          <li className="card">
            <p className="text-xs font-bold tracking-wide text-black/50 uppercase">{t('step1')}</p>
            <h2 className="text-lg font-bold">{t('step1_title')}</h2>
            <p className="text-black/70">{t('step1_desc')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="btn-ghost" onClick={() => app.go('mohar')}>
                {t('skip')}
              </button>
              <button className="btn-primary" onClick={() => app.go('namecheck')}>
                {t('open')} →
              </button>
            </div>
          </li>
          <li className="card border-stamp/30">
            <p className="text-xs font-bold tracking-wide text-black/50 uppercase">{t('step2')}</p>
            <h2 className="text-lg font-bold">{t('step2_title')}</h2>
            <p className="text-black/70">{t('step2_desc')}</p>
            <button className="btn-stamp mt-3 w-full" onClick={() => app.go('mohar')}>
              {t('step2_title')} →
            </button>
          </li>
        </ol>
      )}
    </div>
  )
}
