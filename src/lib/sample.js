// Loads the FAKE "Namoona" card (bundled with the app, no network) as an image.
import frontUrl from '../assets/namoona-front.svg'
import backUrl from '../assets/namoona-back.svg'

export const SAMPLE_URLS = { front: frontUrl, back: backUrl }

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image failed to load'))
    img.src = src
  })
}

/** side: 'front' | 'back' -> canvas (1712×1080) with the sample drawn on it. */
export async function loadSampleCanvas(side = 'front') {
  const img = await loadImage(SAMPLE_URLS[side])
  const c = document.createElement('canvas')
  c.width = 1712
  c.height = 1080
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c
}

/** File from <input type=file> -> HTMLImageElement (via a local blob: URL). */
export async function loadFileImage(file) {
  const url = URL.createObjectURL(file)
  try {
    return await loadImage(url)
  } finally {
    // the decoded image stays usable after the URL is revoked
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
