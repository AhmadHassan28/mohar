// QR on the stamped copy: it points to this app's own #verify page and
// carries the purpose, date and (optional) recipient INSIDE the link
// fragment. Nothing is looked up on a server — the page just reads the link.
// It is a warning for whoever receives the copy, not cryptographic proof:
// anyone could make a QR with other words in it.
import QRCode from 'qrcode'

const MAX = { p: 80, d: 10, r: 60 }

function toBase64Url(bytes) {
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)
  const bin = atob(b64)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

/** {purpose, date, recipient} -> short base64url string (UTF-8 safe). */
export function encodePayload({ purpose = '', date = '', recipient = '' }) {
  const o = { p: String(purpose).slice(0, MAX.p), d: String(date).slice(0, MAX.d) }
  if (recipient) o.r = String(recipient).slice(0, MAX.r)
  return toBase64Url(new TextEncoder().encode(JSON.stringify(o)))
}

/** base64url string -> {purpose, date, recipient} or null if it is not ours. */
export function decodePayload(s) {
  try {
    if (!s || typeof s !== 'string' || s.length > 400 || !/^[A-Za-z0-9_-]+$/.test(s)) return null
    const o = JSON.parse(new TextDecoder().decode(fromBase64Url(s)))
    if (!o || typeof o.p !== 'string' || typeof o.d !== 'string' || !o.p.trim()) return null
    if (!/^\d{2}-\d{2}-\d{4}$/.test(o.d)) return null
    return { purpose: o.p.slice(0, MAX.p), date: o.d, recipient: typeof o.r === 'string' ? o.r.slice(0, MAX.r) : '' }
  } catch {
    return null
  }
}

export function verifyUrl(base, payload) {
  return `${base.replace(/\/+$/, '')}/#verify?p=${encodePayload(payload)}`
}

/** Reads p= from a hash like "#verify?p=...". */
export function payloadFromHash(hash) {
  const q = hash.split('?')[1] || ''
  return new URLSearchParams(q).get('p')
}

/** QR modules for a text: { size, dark(x, y) } (error correction M). */
export function qrMatrix(text) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' })
  return { size: modules.size, dark: (x, y) => !!modules.get(y, x) }
}

/**
 * Draws a QR with a white quiet zone into ctx; box = outer square in px.
 * Pixel-snapped modules so phone cameras read it cleanly.
 */
export function drawQr(ctx, text, x, y, box) {
  const m = qrMatrix(text)
  const quiet = 3
  const cell = Math.floor(box / (m.size + quiet * 2))
  const outer = cell * (m.size + quiet * 2)
  ctx.save()
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x, y, outer, outer)
  ctx.fillStyle = '#111111'
  for (let r = 0; r < m.size; r++)
    for (let c = 0; c < m.size; c++) if (m.dark(c, r)) ctx.fillRect(x + (c + quiet) * cell, y + (r + quiet) * cell, cell, cell)
  ctx.restore()
  return outer
}
