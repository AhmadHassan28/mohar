import { useMemo, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { DOC_TYPES, auditDocuments, scoreBand } from '../lib/names.js'
import { DEFAULT_DOCS, getApplication } from '../lib/purposes.js'
import ScoreRing, { SEVERITY_CLASS } from '../components/ScoreRing.jsx'

let nextId = 1
export function makeRows(types) {
  return types.map((type) => ({ id: nextId++, type, name: '', fatherName: '' }))
}

const SAMPLE = [
  { type: 'CNIC', name: 'Muhammad Ali Khan', fatherName: 'Muhammad Raza' },
  { type: 'Matric', name: 'Mohd Ali', fatherName: 'Mohd Raza' },
  { type: 'Passport', name: 'Muhammad Ali Khan', fatherName: 'Muhammad Raza' },
  { type: 'Degree', name: 'Ali Khan', fatherName: 'Muhammad Raza' },
]

function Tokens({ tokens }) {
  return (
    <span className="flex flex-wrap gap-1">
      {tokens.map((tk, i) => (
        <span key={i} className={`rounded-md border px-2 py-0.5 text-sm font-semibold ${SEVERITY_CLASS[tk.severity]}`}>
          {tk.text}
        </span>
      ))}
    </span>
  )
}

function Comparison({ label, cmp, lang, t }) {
  if (!cmp) return null
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-14 shrink-0 text-xs font-semibold text-black/50 uppercase">{label}</span>
        <Tokens tokens={cmp.tokens} />
        <span className="ml-auto text-sm font-bold text-black/60">{cmp.score}</span>
      </div>
      {cmp.issues.length === 0 ? (
        <p className="mt-1 text-sm text-green-800">{t('nc_all_match')}</p>
      ) : (
        <ul className="mt-1 space-y-1">
          {cmp.issues.map((is, i) => (
            <li key={i} className={`rounded-lg border px-2 py-1 text-sm ${SEVERITY_CLASS[is.severity]}`}>
              {lang === 'en' ? is.messageEn : is.messageUr}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function NameCheck({ app }) {
  const { t, lang } = useI18n()
  const rows = useMemo(() => app.nameRows || makeRows(getApplication(app.application)?.docs || DEFAULT_DOCS), [app.nameRows, app.application])
  const setRows = (fn) => app.setNameRows(typeof fn === 'function' ? fn(rows) : fn)
  const [result, setResult] = useState(null)

  const update = (id, patch) => {
    setResult(null)
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }
  const remove = (id) => {
    setResult(null)
    setRows((rs) => rs.filter((r) => r.id !== id))
  }
  const addRow = () => setRows((rs) => [...rs, ...makeRows(['Other'])])
  const sample = () => {
    const rs = SAMPLE.map((s) => ({ ...s, id: nextId++ }))
    setRows(rs)
    setResult(auditDocuments(rs))
  }
  const clear = () => {
    setRows(rows.map((r) => ({ ...r, name: '', fatherName: '' })))
    setResult(null)
  }
  const check = () => setResult(auditDocuments(rows))

  const band = result ? scoreBand(result.score) : 'none'
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-brand">{t('nc_title')}</h1>
        <p className="mt-1 text-black/70">{t('nc_intro')}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-stamp" onClick={sample}>
          {t('nc_sample')}
        </button>
        <button className="btn-ghost" onClick={clear}>
          {t('nc_clear')}
        </button>
      </div>

      <ul className="space-y-3">
        {rows.map((r, idx) => (
          <li key={r.id} className="card">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="label" htmlFor={`type-${r.id}`}>
                  {t('nc_doc_type')} {idx + 1}
                </label>
                <select id={`type-${r.id}`} className="field" value={r.type} onChange={(e) => update(r.id, { type: e.target.value })}>
                  {DOC_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn-ghost px-3 text-stamp" onClick={() => remove(r.id)} aria-label={`${t('nc_remove')} ${r.type}`}>
                ✕
              </button>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor={`name-${r.id}`}>
                  {t('nc_name')}
                </label>
                <input id={`name-${r.id}`} className="field" autoComplete="off" value={r.name} onChange={(e) => update(r.id, { name: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor={`father-${r.id}`}>
                  {t('nc_father')}
                </label>
                <input id={`father-${r.id}`} className="field" autoComplete="off" value={r.fatherName} onChange={(e) => update(r.id, { fatherName: e.target.value })} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-2 gap-2">
        <button className="btn-ghost" onClick={addRow}>
          + {t('nc_add')}
        </button>
        <button className="btn-primary" onClick={check}>
          {t('nc_check')}
        </button>
      </div>

      {result && (
        <section aria-live="polite" className="space-y-3">
          <div className="card flex items-center gap-4">
            <ScoreRing score={result.score} />
            <div>
              {result.score != null && <p className="text-lg font-bold">{t('nc_verdict_' + band)}</p>}
              <p className="text-black/70">{lang === 'en' ? result.summaryEn : result.summaryUr}</p>
            </div>
          </div>

          {result.reference && result.results.length > 0 && (
            <div className="card border-brand/30 bg-brand-soft">
              <p className="text-xs font-bold text-brand uppercase">
                {t('nc_reference')}: {result.reference.type}
              </p>
              <p className="mt-1 font-semibold">
                {result.reference.name} {result.reference.fatherName ? `· ${result.reference.fatherName}` : ''}
              </p>
            </div>
          )}

          {result.results.map((r, i) => (
            <div key={i} className="card">
              <h3 className="font-bold">{r.doc.type}</h3>
              <Comparison label={t('nc_name_label')} cmp={r.name} lang={lang} t={t} />
              <Comparison label={t('nc_father_label')} cmp={r.father} lang={lang} t={t} />
            </div>
          ))}

          {result.score != null && result.score < 100 && (
            <div className="card border-yellow-300 bg-yellow-50">
              <h3 className="mb-1 font-bold">{t('nc_ask_title')}</h3>
              <ul className="list-disc space-y-1 ps-5">
                {t('nc_ask').map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          <button className="btn-stamp w-full" onClick={() => app.go('mohar')}>
            {t('step2_title')} →
          </button>
        </section>
      )}

      <footer className="text-center text-sm text-black/60">
        <p>{t('nc_disclaimer')}</p>
        <p>{t('nc_nothing_saved')}</p>
      </footer>
    </div>
  )
}
