import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import OfflineBadge from './OfflineBadge.jsx'
import StampLogo from './StampLogo.jsx'

export default function Header({ go, overlay = false }) {
  const { lang, setLang, t } = useI18n()
  // On the landing the header floats over the story; once the page moves it
  // gets a solid manila backing so text never scrolls underneath the logo.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (!overlay) return
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [overlay])
  const solid = 'border-b-2 border-dashed border-toner/15 bg-manila/95 backdrop-blur'
  return (
    <header className={`top-0 z-40 w-full px-4 py-2 transition-colors short:py-0.5 sm:px-8 ${overlay ? `fixed ${scrolled ? solid : 'border-b-2 border-transparent'}` : `sticky ${solid}`}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        <button onClick={() => go('landing')} className="flex min-h-11 items-center gap-2 rounded-lg">
          <StampLogo className="h-10 w-10 short:h-8 short:w-8" />
          <span className="display-wide text-xl text-toner">MOHAR</span>
          <span className="sr-only"> — intro</span>
        </button>
        <div className="flex items-center gap-3">
          <span className="hidden sm:block">
            <OfflineBadge />
          </span>
          <div role="group" aria-label={t('lang_toggle')} className="flex overflow-hidden rounded-full border-2 border-toner bg-paper text-sm">
            <button
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-10 min-w-12 px-3 font-bold ${lang === 'en' ? 'bg-toner text-paper' : 'text-toner'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('ur')}
              aria-pressed={lang === 'ur'}
              lang="ur"
              className={`font-urdu min-h-10 min-w-12 px-3 leading-none ${lang === 'ur' ? 'bg-toner text-paper' : 'text-toner'}`}
            >
              اردو
            </button>
          </div>
        </div>
      </div>
      {!overlay && (
        <div className="mx-auto max-w-6xl sm:hidden short:hidden">
          <OfflineBadge />
        </div>
      )}
    </header>
  )
}
