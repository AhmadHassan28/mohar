import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import { decodePayload, payloadFromHash } from '../lib/qr.js'
import InkStamp from '../components/InkStamp.jsx'

/*
  Opened by scanning the QR on a stamped copy. Everything shown here comes
  from the link itself (#verify?p=...). No server, no lookup, nothing saved.
*/
function fill(tpl, vars) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
}

export default function Verify({ app }) {
  const { t } = useI18n()
  const [data, setData] = useState(() => decodePayload(payloadFromHash(window.location.hash)))
  useEffect(() => {
    const on = () => setData(decodePayload(payloadFromHash(window.location.hash)))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  if (!data) {
    return (
      <div className="space-y-4">
        <h1 className="display text-4xl text-toner">{t('vf_bad_title')}</h1>
        <p className="text-lg text-toner/80">{t('vf_bad_text')}</p>
        <button className="btn-primary" onClick={() => app.go('landing')}>
          {t('vf_what')}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <p className="w-fit rounded-full bg-ink px-3 py-1 text-sm font-bold text-paper">{t('vf_kicker')}</p>
      <section className="card relative overflow-hidden border-2 border-seal/40 p-6" aria-labelledby="vf-h">
        <InkStamp className="pointer-events-none absolute -top-6 -right-6 h-auto w-32 rotate-12 opacity-25" />
        <h1 id="vf-h" className="display relative text-[clamp(1.9rem,7vw,2.8rem)] text-toner">
          {fill(t('vf_title'), { date: data.date })}
        </h1>
        <p className="relative mt-3 text-xl font-bold text-seal-dark">“{data.purpose}”</p>
        {data.recipient && (
          <p className="relative mt-2 text-lg">
            {t('vf_to')} <b>{data.recipient}</b>
          </p>
        )}
        <p className="relative mt-4 text-lg">{t('vf_ask')}</p>
      </section>
      <div className="rounded-xl border-l-4 border-haldi bg-paper p-4">
        <p className="font-bold">{t('vf_note_title')}</p>
        <p className="mt-1 text-toner/80">{t('vf_note')}</p>
      </div>
      <button className="btn-ghost" onClick={() => app.go('landing')}>
        {t('vf_what')}
      </button>
    </div>
  )
}
