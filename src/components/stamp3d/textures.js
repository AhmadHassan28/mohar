// Canvas-drawn textures for the 3D stamp — generated on the phone, so the
// scene needs no image files and no network.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

const FONT = "'Bricolage Grotesque Variable', 'Arial Narrow', Arial, sans-serif"

function tex(c) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

/** The round mohar: rings, text around the edge, a word and date inside. */
export function drawImpression({ ink = '#3d22b3', bg = null, mirror = false, ring = 'MOHAR • SIRF ISI KAAM KE LIYE • ', center = 'COPY', date = '18-12-2026', size = 512 } = {}) {
  const c = canvas(size, size)
  const g = c.getContext('2d')
  const m = size / 2
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, size, size)
  }
  if (mirror) {
    g.translate(size, 0)
    g.scale(-1, 1)
  }
  g.strokeStyle = ink
  g.fillStyle = ink
  g.lineWidth = size * 0.035
  g.beginPath()
  g.arc(m, m, size * 0.46, 0, Math.PI * 2)
  g.stroke()
  g.lineWidth = size * 0.014
  g.beginPath()
  g.arc(m, m, size * 0.29, 0, Math.PI * 2)
  g.stroke()
  // text around the ring, one letter at a time
  g.font = `800 ${size * 0.075}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const r = size * 0.375
  const chars = [...ring]
  chars.forEach((ch, i) => {
    const a = (i / chars.length) * Math.PI * 2 - Math.PI / 2
    g.save()
    g.translate(m + Math.cos(a) * r, m + Math.sin(a) * r)
    g.rotate(a + Math.PI / 2)
    g.fillText(ch, 0, 0)
    g.restore()
  })
  g.font = `800 ${size * 0.13}px ${FONT}`
  g.fillText(center, m, m - size * 0.03)
  g.font = `700 ${size * 0.06}px ${FONT}`
  g.fillText(date, m, m + size * 0.09)
  // worn rubber: knock out random specks so it looks printed, not drawn
  g.globalCompositeOperation = bg ? 'source-over' : 'destination-out'
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = bg || '#000'
    g.globalAlpha = 0.25 + rnd() * 0.6
    g.beginPath()
    g.arc(rnd() * size, rnd() * size, rnd() * size * 0.006 + 0.5, 0, Math.PI * 2)
    g.fill()
  }
  return tex(c)
}

/** Sheesham-like wood: warm brown with long wavy grain lines. */
export function drawWood() {
  const c = canvas(256, 512)
  const g = c.getContext('2d')
  g.fillStyle = '#7b4a2b'
  g.fillRect(0, 0, 256, 512)
  let s = 3
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 70; i++) {
    const x0 = rnd() * 256
    g.strokeStyle = rnd() > 0.5 ? 'rgba(52,26,12,.35)' : 'rgba(170,110,70,.25)'
    g.lineWidth = 0.6 + rnd() * 2.2
    g.beginPath()
    for (let y = 0; y <= 512; y += 16) g.lineTo(x0 + Math.sin(y / 60 + i) * 6 + Math.sin(y / 23) * 2, y)
    g.stroke()
  }
  const t = tex(c)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/** Stamp-pad felt soaked in violet ink. */
export function drawFelt(ink = '#3d22b3') {
  const c = canvas(256, 256)
  const g = c.getContext('2d')
  g.fillStyle = ink
  g.fillRect(0, 0, 256, 256)
  let s = 11
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(10,0,40,.18)' : 'rgba(150,120,255,.12)'
    g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2)
  }
  return tex(c)
}

/** Soft round shadow for under the stamp (cheaper than real shadow maps). */
export function drawBlob() {
  const c = canvas(128, 128)
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  gr.addColorStop(0, 'rgba(27,18,54,.55)')
  gr.addColorStop(1, 'rgba(27,18,54,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}
