import { describe, it, expect } from 'vitest'
import { encodePayload, decodePayload, verifyUrl, payloadFromHash, qrMatrix } from '../src/lib/qr.js'

const sample = { purpose: 'Sirf HEC verification ke liye', date: '18-12-2026', recipient: 'HEC Lahore' }

describe('QR payload', () => {
  it('round-trips purpose, date and recipient', () => {
    expect(decodePayload(encodePayload(sample))).toEqual(sample)
  })
  it('handles Urdu text', () => {
    const u = { purpose: 'صرف ویزا کے لیے', date: '01-02-2027', recipient: '' }
    expect(decodePayload(encodePayload(u))).toEqual(u)
  })
  it('uses only URL-safe characters', () => {
    expect(encodePayload(sample)).toMatch(/^[A-Za-z0-9_-]+$/)
  })
  it('rejects junk and tampered shapes', () => {
    expect(decodePayload('')).toBeNull()
    expect(decodePayload('not base64!')).toBeNull()
    expect(decodePayload(encodePayload({ purpose: '', date: '18-12-2026' }))).toBeNull()
    expect(decodePayload(encodePayload({ purpose: 'x', date: '2026-12-18' }))).toBeNull()
    expect(decodePayload('a'.repeat(500))).toBeNull()
  })
  it('caps very long text', () => {
    const d = decodePayload(encodePayload({ purpose: 'x'.repeat(300), date: '18-12-2026' }))
    expect(d.purpose).toHaveLength(80)
  })
  it('builds a #verify link and reads it back', () => {
    const url = verifyUrl('https://example.app/', sample)
    expect(url.startsWith('https://example.app/#verify?p=')).toBe(true)
    expect(decodePayload(payloadFromHash(new URL(url).hash))).toEqual(sample)
  })
  it('makes a valid QR matrix with finder patterns', () => {
    const m = qrMatrix(verifyUrl('https://example.app', sample))
    expect(m.size).toBeGreaterThanOrEqual(21)
    // top-left finder: dark corner, light ring inside, dark centre
    expect(m.dark(0, 0)).toBe(true)
    expect(m.dark(1, 1)).toBe(false)
    expect(m.dark(3, 3)).toBe(true)
  })
})
