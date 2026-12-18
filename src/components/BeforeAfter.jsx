import { useEffect, useState } from 'react'
import { loadSampleCanvas } from '../lib/sample.js'
import { applyWatermark } from '../lib/watermark.js'
import { useI18n } from '../lib/i18n.js'

/** Plain vs stamped namoona card with a drag slider. */
export default function BeforeAfter() {
  const { t } = useI18n()
  const [imgs, setImgs] = useState(null)
  const [pos, setPos] = useState(55)
  useEffect(() => {
    let alive = true
    loadSampleCanvas('front')
      .then((c) => {
        const wm = applyWatermark(c, { purpose: 'Sirf HEC verification ke liye', seed: 11 })
        if (alive) setImgs({ before: c.toDataURL('image/jpeg', 0.85), after: wm.toDataURL('image/jpeg', 0.85) })
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  if (!imgs) return <div className="aspect-[856/540] w-full animate-pulse rounded-2xl bg-brand-soft" />
  return (
    <div>
      <div className="relative aspect-[856/540] w-full overflow-hidden rounded-2xl shadow-md">
        <img src={imgs.after} alt={t('after')} className="absolute inset-0 h-full w-full" />
        <img src={imgs.before} alt={t('before')} className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <div className="pointer-events-none absolute inset-y-0 w-1 bg-white shadow" style={{ left: `calc(${pos}% - 2px)` }} />
        <span className="absolute top-2 left-2 rounded bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">{t('before')}</span>
        <span className="absolute top-2 right-2 rounded bg-stamp px-2 py-0.5 text-xs font-semibold text-white">{t('after')}</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(+e.target.value)}
        aria-label={t('slider_label')}
        className="mt-2 h-11 w-full accent-[#B42318]"
      />
    </div>
  )
}
