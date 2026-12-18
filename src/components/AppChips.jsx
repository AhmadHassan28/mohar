import { APPLICATIONS } from '../lib/purposes.js'
import { useI18n } from '../lib/i18n.js'

export default function AppChips({ value, onChange, label }) {
  const { t } = useI18n()
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {APPLICATIONS.map((a) => {
        const on = value === a.key
        return (
          <button
            key={a.key}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(a.key)}
            className={`chip ${on ? 'border-brand bg-brand text-white' : 'border-brand/25 bg-white text-brand hover:bg-brand-soft'}`}
          >
            {t('app_' + a.key)}
          </button>
        )
      })}
    </div>
  )
}
