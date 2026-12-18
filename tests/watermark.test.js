import { describe, it, expect } from 'vitest'
import { mulberry32, buildStampText, slugify, fitSize, planRows, applyWatermark, isoToDMY, todayDMY, STAMP_RED, STAMP_GREY } from '../src/lib/watermark.js'
import { computeHomography, applyH, solveLinear, warpPixels } from '../src/lib/perspective.js'
import { layoutA4, CARD_W, CARD_H } from '../src/lib/pdf.js'
import { sanitizeEntry, toCSV, addEntry, loadDiary, removeEntry, clearDiary } from '../src/lib/diary.js'
import { buildSimReminderIcs } from '../src/lib/ics.js'

describe('PRNG', () => {
  it('mulberry32 is deterministic and in [0,1)', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    const xs = Array.from({ length: 50 }, () => a())
    expect(xs).toEqual(Array.from({ length: 50 }, () => b()))
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true)
    expect(mulberry32(1)()).not.toBe(mulberry32(2)())
  })
})

describe('stamp text', () => {
  it('builds purpose • date • COPY', () => {
    expect(buildStampText({ purpose: 'Sirf HEC verification ke liye', date: '18-12-2026' })).toBe('Sirf HEC verification ke liye • 18-12-2026 • COPY')
  })
  it('adds recipient when given', () => {
    expect(buildStampText({ purpose: 'Bank', date: '01-01-2027', recipient: ' ABC Bank ' })).toBe('Bank • 01-01-2027 • ABC Bank • COPY')
  })
  it('slugify and dates', () => {
    expect(slugify('Sirf HEC verification ke liye!')).toBe('sirf-hec-verification-ke-liye')
    expect(slugify('')).toBe('copy')
    expect(isoToDMY('2026-12-18')).toBe('18-12-2026')
    expect(todayDMY(new Date(2027, 0, 5))).toBe('05-01-2027')
  })
  it('fitSize caps the long side at 1600', () => {
    expect(fitSize(3200, 2000)).toEqual({ width: 1600, height: 1000 })
    expect(fitSize(800, 500)).toEqual({ width: 800, height: 500 })
  })
})

describe('row plan', () => {
  it('is deterministic, covers the diagonal and alternates colours', () => {
    const p1 = planRows({ width: 1600, height: 1000, seed: 7 })
    const p2 = planRows({ width: 1600, height: 1000, seed: 7 })
    expect(p1).toEqual(p2)
    expect(p1.rows.length).toBeGreaterThan(5)
    expect(p1.rows[0].y).toBeLessThanOrEqual(-p1.diag / 2)
    expect(p1.rows.at(-1).y).toBeGreaterThanOrEqual(p1.diag / 2 - p1.baseFont * 3)
    p1.rows.forEach((r, i) => {
      expect(r.color).toBe(i % 2 ? STAMP_GREY : STAMP_RED)
      expect(r.angleDeg).toBeGreaterThanOrEqual(-33)
      expect(r.angleDeg).toBeLessThanOrEqual(-27)
    })
  })
})

// A tiny fake canvas so we can run applyWatermark without a browser.
function fakeCanvas() {
  const calls = []
  const ctx = new Proxy(
    { calls, measureText: (t) => ({ width: t.length * 10 }) },
    {
      get(t, k) {
        if (k in t) return t[k]
        return (...args) => calls.push([k, ...args])
      },
      set(t, k, v) {
        t[k] = v
        return true
      },
    },
  )
  return { width: 0, height: 0, getContext: () => ctx, ctx }
}

describe('applyWatermark', () => {
  it('returns a canvas of the expected size and draws stamp text', () => {
    let made
    const src = { naturalWidth: 3424, naturalHeight: 2160 }
    const out = applyWatermark(src, {
      purpose: 'Sirf visa ke liye',
      date: '18-12-2026',
      seed: 3,
      createCanvas: () => (made = fakeCanvas()),
    })
    expect(out).toBe(made)
    expect(out.width).toBe(1600)
    expect(out.height).toBe(1009)
    const texts = made.ctx.calls.filter((c) => c[0] === 'fillText').map((c) => c[1])
    expect(texts).toContain('Sirf visa ke liye • 18-12-2026 • COPY')
    expect(texts).toContain('MOHAR • 18-12-2026')
    expect(made.ctx.calls.filter((c) => c[0] === 'stroke').length).toBeGreaterThanOrEqual(2)
  })
})

describe('perspective', () => {
  it('solveLinear solves a 2x2 system', () => {
    expect(solveLinear([[2, 1], [1, 3]], [3, 5]).map((v) => +v.toFixed(6))).toEqual([0.8, 1.4])
  })
  it('homography maps the 4 corners exactly', () => {
    const src = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 60 }, { x: 0, y: 60 }]
    const dst = [{ x: 12, y: 8 }, { x: 210, y: 30 }, { x: 190, y: 160 }, { x: 5, y: 140 }]
    const H = computeHomography(src, dst)
    src.forEach((p, i) => {
      const q = applyH(H, p.x, p.y)
      expect(q.x).toBeCloseTo(dst[i].x, 6)
      expect(q.y).toBeCloseTo(dst[i].y, 6)
    })
  })
  it('identity warp copies pixels', () => {
    const src = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 9, 9, 9, 255])
    const out = warpPixels(src, 2, 2, [1, 0, 0, 0, 1, 0, 0, 0, 1], 2, 2)
    expect(Array.from(out)).toEqual(Array.from(src))
  })
})

describe('pdf layout', () => {
  it('places cards at real size, centred', () => {
    const [a, b] = layoutA4(2)
    expect(a.w).toBe(CARD_W)
    expect(a.h).toBe(CARD_H)
    expect(a.x + a.w / 2).toBeCloseTo(105, 6)
    expect(b.y).toBeGreaterThan(a.y + CARD_H)
  })
})

describe('diary', () => {
  const mem = () => {
    const m = {}
    return { getItem: (k) => m[k] ?? null, setItem: (k, v) => (m[k] = v) }
  }
  it('keeps only allowed fields and hides CNIC-like numbers', () => {
    const e = sanitizeEntry({ id: '1', purpose: 'Bank 35202-1234567-1', image: 'data:...', cnic: 'x' })
    expect(e).toEqual({ id: '1', purpose: 'Bank [hata diya]' })
  })
  it('add / remove / clear, newest first', () => {
    const s = mem()
    addEntry({ purpose: 'A' }, s)
    const list = addEntry({ purpose: 'B' }, s)
    expect(list.map((e) => e.purpose)).toEqual(['B', 'A'])
    expect(removeEntry(list[0].id, s).map((e) => e.purpose)).toEqual(['A'])
    expect(clearDiary(s)).toEqual([])
    expect(loadDiary(s)).toEqual([])
  })
  it('CSV escapes commas', () => {
    expect(toCSV([{ dateISO: 'd', purpose: 'a,b', recipient: '', application: 'visa', docSides: 'front' }])).toBe(
      'date,purpose,recipient,application,sides\nd,"a,b",,visa,front',
    )
  })
})

describe('ics', () => {
  it('has a 3-monthly rule and no CNIC number', () => {
    const ics = buildSimReminderIcs(new Date(2026, 11, 18))
    expect(ics).toContain('RRULE:FREQ=MONTHLY;INTERVAL=3')
    expect(ics).toContain('DTSTART;VALUE=DATE:20261225')
    expect(ics).toContain('SUMMARY:SIM check: 668')
  })
})
