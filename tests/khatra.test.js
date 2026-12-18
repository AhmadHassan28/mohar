import { describe, it, expect } from 'vitest'
import { coverCrop, verdict, tally, COUNTERS } from '../src/lib/khatra.js'

describe('coverCrop', () => {
  it('keeps the box shape and stays inside a wide photo', () => {
    const k = coverCrop(1600, 900, 400, 500)
    expect(k.sw / k.sh).toBeCloseTo(400 / 500)
    expect(k.sh).toBeCloseTo(900)
    expect(k.sx).toBeCloseTo((1600 - k.sw) / 2)
    expect(k.sy).toBe(0)
  })
  it('leans toward the top of a tall selfie', () => {
    const k = coverCrop(900, 1600, 400, 500)
    expect(k.sw).toBeCloseTo(900)
    expect(k.sy).toBeGreaterThan(0)
    expect(k.sy + k.sh).toBeLessThan(1600)
    expect(k.sy).toBeLessThan((1600 - k.sh) / 2)
  })
})

describe('verdict', () => {
  it('lets an unstamped copy through everywhere', () => {
    expect(COUNTERS.every((c) => verdict(false, 'hec', c.key) === 'ok')).toBe(true)
    expect(tally(false, 'hec')).toEqual({ ok: 4, stop: 0 })
  })
  it('stops a stamped copy everywhere but where it was meant to go', () => {
    expect(verdict(true, 'hec', 'hec')).toBe('ok')
    expect(verdict(true, 'hec', 'sim')).toBe('stop')
    expect(tally(true, 'bank')).toEqual({ ok: 1, stop: 3 })
  })
})
