import { describe, it, expect } from 'vitest'
import { clamp, seg, lerp, easeOut, easeIn, chapterAt, pinnedProgress, viewProgress } from '../src/lib/scroll.js'

describe('scroll helpers', () => {
  it('clamp / seg / lerp', () => {
    expect(clamp(2)).toBe(1)
    expect(clamp(-1)).toBe(0)
    expect(seg(0.5, 0.4, 0.6)).toBeCloseTo(0.5)
    expect(seg(0.1, 0.4, 0.6)).toBe(0)
    expect(seg(0.9, 0.4, 0.6)).toBe(1)
    expect(lerp(10, 20, 0.25)).toBe(12.5)
  })
  it('easing ends at 0 and 1', () => {
    expect(easeOut(0)).toBe(0)
    expect(easeOut(1)).toBe(1)
    expect(easeIn(0.5)).toBeLessThan(0.5)
    expect(easeOut(0.5)).toBeGreaterThan(0.5)
  })
  it('chapterAt picks the last started chapter', () => {
    const starts = [0, 0.2, 0.5, 0.8]
    expect(chapterAt(0, starts)).toBe(0)
    expect(chapterAt(0.49, starts)).toBe(1)
    expect(chapterAt(0.95, starts)).toBe(3)
  })
  it('pinnedProgress goes 0 → 1 while the section scrolls past', () => {
    expect(pinnedProgress(0, 5000, 800)).toBe(0)
    expect(pinnedProgress(-2100, 5000, 800)).toBeCloseTo(0.5)
    expect(pinnedProgress(-4200, 5000, 800)).toBe(1)
    expect(pinnedProgress(300, 5000, 800)).toBe(0)
  })
  it('viewProgress', () => {
    expect(viewProgress(800, 400, 800)).toBe(0)
    expect(viewProgress(-400, 400, 800)).toBe(1)
  })
})
