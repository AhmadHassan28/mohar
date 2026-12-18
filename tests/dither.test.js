import { describe, it, expect } from 'vitest'
import { atkinson } from '../src/lib/dither.js'

const solid = (w, h, v) => {
  const a = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) a.set([v, v, v, 255], i * 4)
  return a
}

describe('atkinson dither', () => {
  it('keeps white as paper and black as ink', () => {
    expect([...atkinson(solid(8, 8, 255), 8, 8)].every((b) => b === 0)).toBe(true)
    expect([...atkinson(solid(8, 8, 0), 8, 8)].every((b) => b === 1)).toBe(true)
  })
  it('turns mid grey into a mix of dots', () => {
    const bits = atkinson(solid(32, 32, 128), 32, 32, { contrast: 1 })
    const ink = bits.reduce((s, b) => s + b, 0) / bits.length
    expect(ink).toBeGreaterThan(0.2)
    expect(ink).toBeLessThan(0.8)
  })
  it('returns one value per pixel', () => {
    expect(atkinson(solid(5, 3, 90), 5, 3)).toHaveLength(15)
  })
})
