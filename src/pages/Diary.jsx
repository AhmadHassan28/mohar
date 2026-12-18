import { useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { clearDiary, loadDiary, removeEntry, toCSV } from '../lib/diary.js'
import { buildSimReminderIcs } from '../lib/ics.js'
import { downloadBlob } from '../lib/download.js'

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return iso
  }
}

export default function Diary() {
  const { t } = useI18n()
  const [list, setList] = useState(loadDiary)

  const exportCsv = () => downloadBlob(new Blob([toCSV(list)], { type: 'text/csv' }), 'mohar-diary.csv')
  const clearAll = () => {
    if (window.confirm(t('di_confirm'))) setList(clearDiary())
  }
  const reminder = () => downloadBlob(new Blob([buildSimReminderIcs()], { type: 'text/calendar' }), 'mohar-sim-check.ics')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-brand">{t('di_title')}</h1>
        <p className="mt-1 text-black/70">{t('di_sub')}</p>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-brand/30 p-6 text-center text-black/60">{t('di_empty')}</p>
      ) : (
        <>
          <ul className="space-y-2">
            {list.map((e) => (
              <li key={e.id} className="card flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold break-words">{e.purpose || '—'}</p>
                  {e.recipient && <p className="text-black/70 break-words">→ {e.recipient}</p>}
                  <p className="text-sm text-black/55">
                    {fmt(e.dateISO)} · {e.application ? t('app_' + e.application) : ''} ·{' '}
                    {e.docSides === 'front+back' ? t('di_sides_both') : e.docSides === 'back' ? t('mo_back') : t('di_sides_front')}
                  </p>
                </div>
                <button className="btn-ghost px-3 text-sm text-stamp" onClick={() => setList(removeEntry(e.id))} aria-label={`${t('di_delete')}: ${e.purpose}`}>
                  {t('di_delete')}
                </button>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={exportCsv}>
              {t('di_export')}
            </button>
            <button className="btn-ghost text-stamp" onClick={clearAll}>
              {t('di_clear_all')}
            </button>
          </div>
        </>
      )}

      <section className="card border-brand/30 bg-brand-soft" aria-labelledby="sim-h">
        <h2 id="sim-h" className="text-lg font-bold text-brand">
          📱 {t('sim_title')}
        </h2>
        <p className="mt-1">{t('sim_text')}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href="sms:668" className="btn-primary">
            {t('sim_sms')}
          </a>
          <button className="btn-ghost" onClick={reminder}>
            🔔 {t('sim_reminder')}
          </button>
        </div>
        <p className="mt-2 text-xs text-black/60">{t('sim_note')}</p>
      </section>
    </div>
  )
}
