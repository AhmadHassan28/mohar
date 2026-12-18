import { jsPDF } from 'jspdf'

// Real ID-card size in millimetres (ISO/IEC 7810 ID-1).
export const CARD_W = 85.6
export const CARD_H = 54

/** Where to put the cards on an A4 page (210 × 297 mm), centred. Pure. */
export function layoutA4(count) {
  const x = (210 - CARD_W) / 2
  const gap = 14
  const total = count * CARD_H + (count - 1) * gap
  const top = Math.max(30, (297 - total) / 2 - 20)
  return Array.from({ length: count }, (_, i) => ({ x, y: top + i * (CARD_H + gap), w: CARD_W, h: CARD_H }))
}

/** exportA4(front, back?, {purpose, date}) -> Blob (application/pdf). */
export function exportA4(frontCanvas, backCanvas, { purpose = '', date = '' } = {}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const canvases = [frontCanvas, backCanvas].filter(Boolean)
  const boxes = layoutA4(canvases.length)
  canvases.forEach((c, i) => {
    const b = boxes[i]
    doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', b.x, b.y, b.w, b.h)
    doc.setDrawColor(180)
    doc.setLineWidth(0.2)
    doc.rect(b.x, b.y, b.w, b.h)
  })
  doc.setFontSize(9)
  doc.setTextColor(90)
  // jsPDF's built-in font is Latin only, so the footer stays in Roman Urdu.
  const footer = `Mohar laga hua copy • ${purpose} • ${date}`
  doc.text(footer, 105, 285, { align: 'center', maxWidth: 180 })
  return doc.output('blob')
}
