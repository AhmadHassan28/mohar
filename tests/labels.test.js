import { describe, it, expect } from 'vitest'
import { stackLabels } from '../src/lib/labels.js'

const overlaps = (items) => {
  const s = [...items].sort((a, b) => a.top - b.top)
  return s.some((it, i) => i > 0 && it.top < s[i - 1].top + s[i - 1].h)
}

describe('stackLabels', () => {
  it('keeps a label level with its anchor when there is room', () => {
    const [a] = stackLabels([{ y: 100, h: 20 }], { top: 0, bottom: 400 })
    expect(a.top).toBe(90)
  })
  it('pushes crowded labels apart and keeps their order', () => {
    const items = stackLabels([{ y: 100, h: 40 }, { y: 104, h: 40 }, { y: 98, h: 40 }], { top: 0, bottom: 400 })
    expect(overlaps(items)).toBe(false)
    expect(items[2].top).toBeLessThan(items[0].top)
  })
  it('shifts the stack up instead of running past the bottom', () => {
    const items = stackLabels([{ y: 380, h: 40 }, { y: 390, h: 40 }], { top: 0, bottom: 400 })
    expect(Math.max(...items.map((i) => i.top + i.h))).toBeLessThanOrEqual(400)
    expect(overlaps(items)).toBe(false)
  })
})
