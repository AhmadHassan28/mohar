import { useEffect, useState } from 'react'
import { loadSampleCanvas } from '../lib/sample.js'
import { applyWatermark } from '../lib/watermark.js'

// The fake namoona card, plain and stamped — rendered once, locally, by the
// same watermark engine the app uses (so the story shows the real output).
let cache = null
function build() {
  if (!cache) {
    cache = loadSampleCanvas('front').then((c) => ({
      plain: c.toDataURL('image/jpeg', 0.86),
      stamped: applyWatermark(c, { purpose: 'Sirf HEC verification ke liye', date: '18-12-2026', seed: 11 }).toDataURL('image/jpeg', 0.86),
    }))
  }
  return cache
}

export function useSampleImages() {
  const [imgs, setImgs] = useState(null)
  useEffect(() => {
    let alive = true
    build()
      .then((v) => alive && setImgs(v))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return imgs
}
