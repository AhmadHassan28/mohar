// Mohar watermark engine — pure-ish functions. Images never leave memory/canvas.

export const STAMP_RED = '#B42318'
export const STAMP_GREY = '#374151'

/**
 * mulberry32: a tiny, fast seeded pseudo-random number generator.
 * Same seed -> same sequence of numbers in [0, 1). We use it so the watermark
 * looks "hand-stamped" (slightly irregular, harder to erase with a simple
 * repeating-pattern filter) but tests can still be deterministic.
 */
export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Random number in [-amount, +amount] from a PRNG. */
export function jitter(rand, amount) {
  return (rand() * 2 - 1) * amount
}

/** Today's date as DD-MM-YYYY. */
export function todayDMY(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}-${mm}-${d.getFullYear()}`
}

/** "2026-12-18" (from <input type=date>) -> "18-12-2026". */
export function isoToDMY(iso) {
  if (!iso) return todayDMY()
  const [y, m, d] = iso.split('-')
  return `${d}-${m}-${y}`
}

/** Builds the text that is repeated across the card. */
export function buildStampText({ purpose, date, recipient }) {
  const parts = [String(purpose || '').trim() || 'Sirf mehdood istemal ke liye', date || todayDMY()]
  if (recipient && recipient.trim()) parts.push(recipient.trim())
  parts.push('COPY')
  return parts.join(' • ')
}

/** "Sirf HEC verification ke liye" -> "sirf-hec-verification-ke-liye" */
export function slugify(text) {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'copy'
  )
}

/** Scale (w, h) so the longest side is at most `max` (never upscale). */
export function fitSize(w, h, max = 1600) {
  const s = Math.min(1, max / Math.max(w, h))
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) }
}

/**
 * Plans every row of stamp text, without drawing anything. Pure, so it is easy
 * to test and to explain:
 *  - We rotate the whole drawing around the image centre by about -30 degrees.
 *  - In that rotated space we lay rows from -diag/2 to +diag/2 (diag = image
 *    diagonal), so the rows cover every corner even after rotation.
 *  - Each row gets a little randomness (angle, x offset, spacing, size) so the
 *    pattern is not a perfect grid that software could easily subtract.
 */
export function planRows({ width, height, seed = 1 }) {
  const rand = mulberry32(seed)
  const diag = Math.sqrt(width * width + height * height)
  const baseFont = Math.max(14, Math.round(Math.min(width, height) / 16))
  const rows = []
  let y = -diag / 2
  let i = 0
  while (y < diag / 2 + baseFont) {
    const fontSize = baseFont * (1 + jitter(rand, 0.08))
    rows.push({
      y,
      fontSize,
      angleDeg: -30 + jitter(rand, 3),
      xOffset: -rand() * fontSize * 8,
      color: i % 2 === 0 ? STAMP_RED : STAMP_GREY,
    })
    y += baseFont * 2.4 * (1 + jitter(rand, 0.1))
    i++
  }
  return { rows, diag, baseFont }
}

function makeCanvas(w, h, createCanvas) {
  const c = createCanvas ? createCanvas(w, h) : document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function sourceSize(src) {
  return {
    w: src.naturalWidth || src.videoWidth || src.width,
    h: src.naturalHeight || src.videoHeight || src.height,
  }
}

/**
 * applyWatermark(source, options) -> new canvas with the stamp on it.
 * options: { purpose, date, recipient?, strength: 'strong'|'light', seed?, createCanvas? }
 */
export function applyWatermark(source, options = {}) {
  const { purpose, recipient, strength = 'strong', seed = 20251, createCanvas, qr = null, drawQr = null } = options
  const date = options.date || todayDMY()
  const { w, h } = sourceSize(source)
  const { width, height } = fitSize(w, h, 1600)
  const canvas = makeCanvas(width, height, createCanvas)
  const ctx = canvas.getContext('2d')

  // 1) the original picture, scaled down to max 1600px on the long side
  ctx.drawImage(source, 0, 0, width, height)

  const alpha = strength === 'light' ? 0.18 : 0.35
  const text = buildStampText({ purpose, date, recipient })
  const { rows, diag } = planRows({ width, height, seed })
  const rand = mulberry32(seed * 7 + 3)

  // 2) rows of repeated text, rotated around the centre
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.textBaseline = 'middle'
  for (const row of rows) {
    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.rotate((row.angleDeg * Math.PI) / 180)
    ctx.font = `700 ${row.fontSize.toFixed(1)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
    ctx.fillStyle = row.color
    const unit = ctx.measureText(text + '   ').width || row.fontSize * text.length * 0.55
    for (let x = -diag / 2 + row.xOffset; x < diag / 2; x += unit) {
      ctx.fillText(text, x, row.y)
    }
    ctx.restore()
  }

  // 3) 2–3 thin lines crossing the whole card (also over the photo), so the
  //    photo area cannot be cleanly cut out and reused.
  const lines = 2 + Math.floor(rand() * 2)
  ctx.lineWidth = Math.max(1.5, Math.min(width, height) / 300)
  for (let i = 0; i < lines; i++) {
    ctx.strokeStyle = i % 2 === 0 ? STAMP_RED : STAMP_GREY
    ctx.beginPath()
    ctx.moveTo(0, height * (0.1 + rand() * 0.8))
    ctx.lineTo(width, height * (0.1 + rand() * 0.8))
    ctx.stroke()
  }
  ctx.restore()

  // 4) a small solid label in the bottom-right corner (or left of the QR)
  const label = `MOHAR • ${date}`
  const fs = Math.max(12, Math.round(Math.min(width, height) / 26))
  ctx.save()
  ctx.font = `800 ${fs}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
  const lw = ctx.measureText(label).width || fs * label.length * 0.6
  const pad = fs * 0.45
  // 5) optional QR (drawn on a white square so phones can read it); the
  //    label then moves to its left
  let qrW = 0
  if (qr && drawQr) {
    const box = Math.round(Math.min(width, height) * 0.24)
    const m = Math.round(fs * 0.5)
    drawQr(ctx, qr, width - box - m, height - box - m, box)
    qrW = box + m
  }
  const bx = width - qrW - lw - pad * 2 - fs * 0.5
  const by = height - fs - pad * 2 - fs * 0.5
  ctx.globalAlpha = 0.92
  ctx.fillStyle = STAMP_RED
  ctx.fillRect(bx, by, lw + pad * 2, fs + pad * 2)
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, bx + pad, by + pad + fs / 2)
  ctx.restore()

  return canvas
}

/** canvas -> JPEG Blob (quality 0.92). */
export function exportJPG(canvas, quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('JPG export failed'))), 'image/jpeg', quality)
  })
}
