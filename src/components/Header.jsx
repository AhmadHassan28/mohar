import { useI18n } from '../lib/i18n.js'
import OfflineBadge from './OfflineBadge.jsx'
import StampLogo from './StampLogo.jsx'

export default function Header({ go }) {
  const { lang, setLang, t } = useI18n()
  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-paper/95 px-4 py-2 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <button onClick={() => go('landing')} className="flex min-h-11 items-center gap-2 rounded-lg" aria-label="Mohar — intro">
          <StampLogo className="h-9 w-9" />
          <span className="text-xl font-extrabold tracking-tight text-brand">Mohar</span>
        </button>
        <div role="group" aria-label={t('lang_toggle')} className="flex overflow-hidden rounded-full border border-brand/30 bg-white text-sm">
          <button
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
            className={`min-h-11 min-w-12 px-3 font-semibold ${lang === 'en' ? 'bg-brand text-white' : 'text-brand'}`}
          >
            EN
          </button>
          <button
            onClick={() => setLang('ur')}
            aria-pressed={lang === 'ur'}
            lang="ur"
            className={`font-urdu min-h-11 min-w-12 px-3 leading-none ${lang === 'ur' ? 'bg-brand text-white' : 'text-brand'}`}
          >
            اردو
          </button>
        </div>
      </div>
      <OfflineBadge />
    </header>
  )
}
