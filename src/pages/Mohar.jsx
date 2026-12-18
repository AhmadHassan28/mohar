import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n.js'
import AppChips from '../components/AppChips.jsx'
import CornerCropper from '../components/CornerCropper.jsx'
import StampDrop from '../components/StampDrop.jsx'
import { applyWatermark, exportJPG, isoToDMY, slugify } from '../lib/watermark.js'
import { warpToRect } from '../lib/perspective.js'
import { addEntry } from '../lib/diary.js'
import { saveOrShare } from '../lib/download.js'
import { loadFileImage, loadSampleCanvas } from '../lib/sample.js'
import { purposeText } from '../lib/purposes.js'
import { verifyUrl, drawQr } from '../lib/qr.js'
import { APP_URL } from '../config.js'

const EMPTY = { stage: 'empty', original: null, source: null } // stage: empty | crop | ready
const SEEDS = { front: 101, back: 202 } // fixed per side so the preview doesn't jump while typing

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Mohar({ app }) {
  const { t, lang } = useI18n()
  const [side, setSide] = useState('front')
  const [slots, setSlots] = useState({ front: EMPTY, back: EMPTY })
  const [purpose, setPurpose] = useState(() => purposeText(app.application || 'other', lang))
  const [recipient, setRecipient] = useState('')
  const [dateISO, setDateISO] = useState(todayISO)
  const [strength, setStrength] = useState('strong')
  const [qrOn, setQrOn] = useState(false) // optional QR → #verify page, off by default
  const [results, setResults] = useState({ front: null, back: null })
  const [anim, setAnim] = useState(null)
  const stampedOnce = useRef({ front: false, back: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const previewRef = useRef(null)
  const fileRef = useRef(null)

  const slot = slots[side]
  const setSlot = (s, v) => setSlots((all) => ({ ...all, [s]: v }))
  const date = isoToDMY(dateISO)

  // "Sample try karo" from the Landing page: load both sides of the namoona card.
  useEffect(() => {
    if (!app.pendingSample) return
    app.setPendingSample(false)
    setPurpose(purposeText('hec', lang))
    Promise.all([loadSampleCanvas('front'), loadSampleCanvas('back')])
      .then(([f, b]) => setSlots({ front: { stage: 'ready', original: null, source: f }, back: { stage: 'ready', original: null, source: b } }))
      .catch(() => setError(t('mo_img_error')))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.pendingSample])

  // Re-draw the watermark 150ms after the user stops changing options.
  useEffect(() => {
    const id = setTimeout(() => {
      const next = {}
      for (const s of ['front', 'back']) {
        const slot = slots[s]
        const qr = qrOn ? verifyUrl(APP_URL, { purpose, date, recipient }) : null
        next[s] = slot.stage === 'ready' && slot.source ? applyWatermark(slot.source, { purpose, date, recipient, strength, seed: SEEDS[s], qr, drawQr }) : null
      }
      setResults(next)
    }, 150)
    return () => clearTimeout(id)
  }, [slots, purpose, date, recipient, strength, qrOn])

  // Copy the active side's result into the visible preview canvas.
  useEffect(() => {
    const res = results[side]
    const c = previewRef.current
    if (!res || !c) return
    c.width = res.width
    c.height = res.height
    c.getContext('2d').drawImage(res, 0, 0)
    if (!stampedOnce.current[side]) {
      stampedOnce.current[side] = true
      setAnim(side + Date.now())
    }
  }, [results, side, slot.stage])

  async function onFile(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = '' // allow choosing the same file again
    if (!file) return
    setError('')
    setBusy(true)
    try {
      const img = await loadFileImage(file)
      setSlot(side, { stage: 'crop', original: img, source: null })
    } catch {
      setError(t('mo_img_error'))
    } finally {
      setBusy(false)
    }
  }

  async function loadSample() {
    setError('')
    try {
      const c = await loadSampleCanvas(side)
      setSlot(side, { stage: 'ready', original: null, source: c })
    } catch {
      setError(t('mo_img_error'))
    }
  }

  function confirmCrop(corners) {
    const slot = slots[side]
    setBusy(true)
    // let the "Processing…" label paint before the heavy pixel loop
    setTimeout(() => {
      try {
        const flat = warpToRect(slot.original, corners)
        setSlot(side, { ...slot, stage: 'ready', source: flat })
      } catch {
        setError(t('mo_img_error'))
      } finally {
        setBusy(false)
      }
    }, 30)
  }

  const record = (docSides) =>
    addEntry({ purpose, recipient, application: app.application || 'other', docSides, dateISO: new Date().toISOString() })

  function afterSave(how) {
    if (how === 'cancelled') return
    setNotice(how === 'opened' ? t('mo_saved_ios') : t('mo_saved'))
    setTimeout(() => setNotice(''), 6000)
  }

  async function downloadJPG() {
    const res = results[side]
    if (!res) return
    setBusy(true)
    try {
      const blob = await exportJPG(res)
      const how = await saveOrShare(blob, `mohar-${slugify(purpose)}-${date}${side === 'back' ? '-back' : ''}.jpg`)
      if (how !== 'cancelled') record(side)
      afterSave(how)
    } finally {
      setBusy(false)
    }
  }

  async function downloadPDF() {
    const f = results.front || results.back
    const b = results.front ? results.back : null
    if (!f) return
    setBusy(true)
    try {
      const { exportA4 } = await import('../lib/pdf.js') // jsPDF loaded only when needed
      const blob = exportA4(f, b, { purpose, date })
      const how = await saveOrShare(blob, `mohar-${slugify(purpose)}-${date}.pdf`)
      if (how !== 'cancelled') record(b ? 'front+back' : results.front ? 'front' : 'back')
      afterSave(how)
    } finally {
      setBusy(false)
    }
  }

  const hasAny = results.front || results.back

  return (
    <div className="space-y-4">
      <h1 className="display text-4xl text-toner">{t('mo_title')}</h1>

      {/* Front / Back tabs */}
      <div role="tablist" aria-label="Card side" className="grid grid-cols-2 gap-1 rounded-xl bg-toner/5 p-1">
        {['front', 'back'].map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={side === s}
            onClick={() => setSide(s)}
            className={`min-h-11 rounded-lg font-semibold ${side === s ? 'bg-white text-brand shadow' : 'text-toner/65'}`}
          >
            {t(s === 'front' ? 'mo_front' : 'mo_back')} {slots[s].stage === 'ready' ? '✓' : ''}
          </button>
        ))}
      </div>

      {/* Preview / crop area */}
      <section className="card p-3" aria-live="polite">
        {slot.stage === 'empty' && (
          <div className="flex aspect-[856/540] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-brand/30 p-4 text-center">
            <p className="text-toner/75">{t('mo_empty')}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
                📷 {busy ? t('mo_processing') : t('mo_pick')}
              </button>
              <button className="btn-ghost" onClick={loadSample}>
                {t('mo_sample')}
              </button>
            </div>
          </div>
        )}
        {slot.stage === 'crop' && slot.original && (
          <CornerCropper key={slot.original.src} image={slot.original} busy={busy} onConfirm={confirmCrop} onSkip={() => setSlot(side, { ...slot, stage: 'ready', source: slot.original })} />
        )}
        {slot.stage === 'ready' && (
          <div>
            <div className={`relative ${anim && anim.startsWith(side) ? 'shake' : ''}`}>
              {!results[side] && <div className="aspect-[856/540] w-full animate-pulse rounded-xl bg-brand-soft" />}
              <canvas ref={previewRef} className={`block h-auto w-full rounded-xl shadow ${results[side] ? '' : 'hidden'}`} role="img" aria-label={`${purpose} • ${date}`} />
              {anim && anim.startsWith(side) && results[side] && <StampDrop key={anim} />}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {slot.original && (
                <button className="btn-ghost text-sm" onClick={() => setSlot(side, { ...slot, stage: 'crop' })}>
                  ✂️ {t('mo_recrop')}
                </button>
              )}
              <button className="btn-ghost text-sm" onClick={() => fileRef.current?.click()}>
                📷 {t('mo_pick')}
              </button>
              <button className="btn-ghost text-sm text-stamp" onClick={() => setSlot(side, EMPTY)}>
                {t('mo_remove')}
              </button>
            </div>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={onFile} tabIndex={-1} aria-hidden="true" />
        {error && (
          <p role="alert" className="mt-2 rounded-lg bg-stamp-soft p-2 text-sm font-semibold text-stamp">
            {error}
          </p>
        )}
        <p className="mt-2 text-sm text-brand">🔒 {t('mo_privacy')}</p>
      </section>

      {/* Options */}
      <section className="card space-y-3">
        <div>
          <p className="label">{t('mo_purpose')}</p>
          <AppChips
            value={app.application}
            label={t('mo_purpose')}
            onChange={(k) => {
              app.setApplication(k)
              setPurpose(purposeText(k, lang))
            }}
          />
          <input aria-label={t('mo_purpose')} className="field mt-2" value={purpose} maxLength={80} onChange={(e) => setPurpose(e.target.value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="recipient">
              {t('mo_recipient')}
            </label>
            <input id="recipient" className="field" value={recipient} maxLength={60} placeholder={t('mo_recipient_ph')} onChange={(e) => setRecipient(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="date">
              {t('mo_date')}
            </label>
            <input id="date" type="date" className="field" value={dateISO} onChange={(e) => setDateISO(e.target.value || todayISO())} />
          </div>
        </div>
        <div>
          <p className="label">{t('mo_strength')}</p>
          <div role="radiogroup" aria-label={t('mo_strength')} className="grid grid-cols-2 gap-2">
            {['strong', 'light'].map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={strength === s}
                onClick={() => setStrength(s)}
                className={`chip justify-center ${strength === s ? 'border-stamp bg-stamp text-white' : 'border-toner/20 bg-white text-ink'}`}
              >
                {t(s === 'strong' ? 'mo_strong' : 'mo_light')}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="label" id="qr-label">
              {t('mo_qr')}
            </p>
            <p className="text-sm text-toner/70">{t('mo_qr_help')}</p>
          </div>
          <button
            role="switch"
            aria-checked={qrOn}
            aria-labelledby="qr-label"
            onClick={() => setQrOn((v) => !v)}
            className={`relative mt-1 h-8 w-14 shrink-0 rounded-full border-2 transition-colors ${qrOn ? 'border-ink bg-ink' : 'border-toner/30 bg-paper'}`}
          >
            <span className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full shadow transition-transform ${qrOn ? 'translate-x-6 bg-paper' : 'bg-toner/40'}`} />
          </button>
        </div>
        <p className="text-xs text-toner/65">{t('mo_weak')}</p>
      </section>

      {notice && (
        <p role="status" className="rounded-xl bg-brand-soft p-3 text-sm font-semibold text-brand">
          {notice}
        </p>
      )}

      {/* Sticky download bar above the bottom nav */}
      <div className="fixed inset-x-0 bottom-16 z-20 short:bottom-11 short:py-1 border-t border-toner/20 bg-paper/95 px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2 text-sm">
          <button className="btn-ghost" onClick={downloadJPG} disabled={!results[side] || busy}>
            ⬇ {t('mo_download_jpg')}
          </button>
          <button className="btn-stamp" onClick={downloadPDF} disabled={!hasAny || busy}>
            ⬇ {t('mo_download_pdf')}
          </button>
        </div>
      </div>
    </div>
  )
}
