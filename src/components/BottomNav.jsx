import { useI18n } from '../lib/i18n.js'

const ITEMS = [
  { key: 'home', icon: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z' },
  { key: 'namecheck', icon: 'M4 6h16M4 12h10M4 18h7M17 15l2 2 3-4' },
  { key: 'mohar', icon: 'M12 3a4 4 0 014 4c0 2-2 3-2 5h-4c0-2-2-3-2-5a4 4 0 014-4zM5 15h14v3H5zM4 21h16' },
  { key: 'diary', icon: 'M6 3h11a2 2 0 012 2v16H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h8M8 12h8M8 16h5' },
]

export default function BottomNav({ route, go }) {
  const { t } = useI18n()
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-toner bg-paper pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid max-w-3xl grid-cols-4">
        {ITEMS.map((it) => {
          const active = route === it.key
          return (
            <li key={it.key}>
              <button
                onClick={() => go(it.key)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-0.5 text-xs short:min-h-11 short:flex-row short:gap-2 font-semibold ${active ? 'text-ink' : 'text-toner/60'}`}
              >
                <span aria-hidden="true" className={`mb-0.5 h-1 w-8 rounded-full short:hidden ${active ? 'bg-ink' : 'bg-transparent'}`} />
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={it.icon} />
                </svg>
                {t('nav_' + it.key)}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
