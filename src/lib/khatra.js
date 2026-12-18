// "Photo ka khatra" demo: the user's own photo on the FAKE namoona card, to
// show how far one unstamped copy can travel, and what a Mohar changes.
// The photo is only drawn onto a canvas in memory: never stored or sent.

// the photo box on the sample card, in the 1712×1080 canvas from loadSampleCanvas
export const SLOT = { x: 80, y: 224, w: 400, h: 500, r: 28 }

// the places one copy can end up; the user picks which one they meant
export const COUNTERS = [
  { key: 'sim', icon: 'M8 3h6l4 4v13a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM10 12h5v5h-5z' },
  { key: 'bank', icon: 'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18' },
  { key: 'rent', icon: 'M4 11l8-6 8 6v9H4zM10 20v-5h4v5' },
  { key: 'hec', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5' },
]

/*
  Which part of a photo fills a w×h box without stretching ("cover").
  The crop keeps the box's shape and is centred across; down the photo it
  sits at focusY (0 = top, 1 = bottom). 0.35 keeps a selfie's face, which is
  usually in the upper half, inside the box.
*/
export function coverCrop(sw, sh, dw, dh, focusY = 0.35) {
  const scale = Math.max(dw / sw, dh / sh)
  const cw = dw / scale
  const ch = dh / scale
  return { sx: (sw - cw) / 2, sy: Math.min(Math.max((sh - ch) * focusY, 0), sh - ch), sw: cw, sh: ch }
}

/** Unstamped copies pass everywhere; a stamped one only where it was meant to go. */
export function verdict(stamped, givenFor, counter) {
  return !stamped || counter === givenFor ? 'ok' : 'stop'
}

export function tally(stamped, givenFor, keys = COUNTERS.map((c) => c.key)) {
  const ok = keys.filter((k) => verdict(stamped, givenFor, k) === 'ok').length
  return { ok, stop: keys.length - ok }
}

function roundRect(ctx, { x, y, w, h, r }) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * The sample card with `face` (an image, or null for the grey silhouette)
 * in its photo box. The photo still says NAMOONA across it, so the result
 * can never pass for a real card.
 */
export function composeCard(card, face) {
  const c = document.createElement('canvas')
  c.width = card.width
  c.height = card.height
  const ctx = c.getContext('2d')
  ctx.drawImage(card, 0, 0)
  if (!face) return c
  const fw = face.naturalWidth || face.width
  const fh = face.naturalHeight || face.height
  const k = coverCrop(fw, fh, SLOT.w, SLOT.h)
  ctx.save()
  roundRect(ctx, SLOT)
  ctx.clip()
  ctx.drawImage(face, k.sx, k.sy, k.sw, k.sh, SLOT.x, SLOT.y, SLOT.w, SLOT.h)
  ctx.translate(SLOT.x + SLOT.w / 2, SLOT.y + SLOT.h / 2)
  ctx.rotate(-0.42)
  ctx.font = '900 86px Arial, Helvetica, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(180,35,24,0.42)'
  ctx.fillText('NAMOONA', 0, 0)
  ctx.restore()
  ctx.lineWidth = 6
  ctx.strokeStyle = '#9aa5b1'
  roundRect(ctx, SLOT)
  ctx.stroke()
  return c
}
