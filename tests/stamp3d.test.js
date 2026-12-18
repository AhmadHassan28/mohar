import { describe, it, expect } from 'vitest'
import { stampPose, beatAt, canRender3D, HIT, PAD } from '../src/lib/stamp3d.js'

describe('3D stamp choreography', () => {
  it('starts on the ink pad and leaves the card at the end', () => {
    const a = stampPose(0)
    expect(a.x).toBeCloseTo(PAD.x)
    expect(a.reveal).toBe(0)
    const z = stampPose(1)
    expect(z.y).toBeGreaterThan(3)
    expect(z.reveal).toBe(1)
    expect(z.cam).toBe(1)
  })
  it('touches the card exactly at the hit, with the rubber squashed', () => {
    const h = stampPose(0.645)
    expect(h.x).toBeCloseTo(HIT.x, 1)
    expect(h.y).toBeLessThan(0.1)
    expect(h.squash).toBeGreaterThan(0.5)
    expect(h.tiltX).toBeCloseTo(0, 2)
  })
  it('has ink on the rubber after the pad and before the press', () => {
    expect(stampPose(0.03).inked).toBe(0)
    expect(stampPose(0.4).inked).toBe(1)
  })
  it('never reveals the watermark before the stamp lands', () => {
    for (let p = 0; p < 0.64; p += 0.02) expect(stampPose(p).reveal).toBe(0)
  })
  it('clamps out-of-range progress', () => {
    expect(stampPose(-1)).toEqual(stampPose(0))
    expect(stampPose(2)).toEqual(stampPose(1))
  })
  it('steps through captions in order', () => {
    expect(beatAt(0)).toBe(0)
    expect(beatAt(0.4)).toBe(2)
    expect(beatAt(0.99)).toBe(4)
  })
  it('falls back to 2D without WebGL or with reduced motion', () => {
    const doc = { createElement: () => ({ getContext: () => null }) }
    expect(canRender3D({ document: doc, navigator: {} })).toBe(false)
    const ok = { createElement: () => ({ getContext: () => ({}) }) }
    expect(canRender3D({ document: ok, navigator: { deviceMemory: 8 } })).toBe(true)
    expect(canRender3D({ document: ok, navigator: { deviceMemory: 2 } })).toBe(false)
    expect(canRender3D({ document: ok, navigator: {}, matchMedia: () => ({ matches: true }) })).toBe(false)
  })
})
