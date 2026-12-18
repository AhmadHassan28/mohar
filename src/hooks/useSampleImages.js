import { useEffect, useState } from 'react'
import { loadSampleCanvas } from '../lib/sample.js'
import { applyWatermark } from '../lib/watermark.js'
import { photostat } from '../lib/dither.js'

// The fake namoona card, rendered once, locally, by the same watermark engine
// the app uses (so the landing shows the real output):
//   plain    – the card as it is
//   stamped  – the card with a Mohar
//   layer    – only the Mohar text on a transparent sheet (for the exploded view)
//   copy     – a small dithered "photostat" of the card
export const STORY_PURPOSE = 'Sirf HEC verification ke liye'
export const STORY_DATE = '18-12-2026'

let cache = null
function build() {
  if (!cache) {
    cache = loadSampleCanvas('front').then((c) => {
      const opts = { purpose: STORY_PURPOSE, date: STORY_DATE, seed: 11 }
      const blank = document.createElement('canvas')
      blank.width = c.width
      blank.height = c.height
      return {
        plain: c.toDataURL('image/jpeg', 0.86),
        stamped: applyWatermark(c, opts).toDataURL('image/jpeg', 0.86),
        layer: applyWatermark(blank, opts).toDataURL('image/png'),
        copy: photostat(c, 360).toDataURL('image/png'),
      }
    })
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
