// The choreography of the 3D rubber stamp, as a pure function of scroll
// progress p (0..1). Kept out of the 3D component so it can be unit-tested
// and so the scene only has to copy numbers onto objects.
//
// World units: the card lies flat at the origin (3.4 × 2.15, like an ID
// card), the ink pad sits to its left. y is up.
import { clamp, seg, lerp, easeIn, easeOut } from './scroll.js'

export const PAD = { x: -2.75, z: 0.35 }
export const CARD = { w: 3.4, h: 2.15 }
export const HIT = { x: 0.25, z: 0.05 } // where the stamp lands on the card
const REST_Y = 0.42 // stamp standing on the pad (rubber touching the felt)
const HOVER_Y = 1.9
const CONTACT_Y = 0.08 // rubber touching the card

export const BEATS = [0, 0.16, 0.36, 0.56, 0.78] // caption changes

/**
 * @returns {{ x, y, z, tiltX, tiltZ, spin, squash, inked, reveal, mark, cam }}
 *  tiltX/tiltZ/spin in radians; squash 0..1 (rubber compressed);
 *  inked 0..1 (ink on the rubber); reveal 0..1 (watermark spread on the card);
 *  mark 0..1 (round ink impression); cam 0..1 (camera: 0 = three-quarter
 *  view, 1 = looking straight down at the stamped card).
 */
export function stampPose(pRaw) {
  const p = clamp(pRaw)
  // 1) press into the ink pad, then lift off
  const dab = seg(p, 0.06, 0.12) * (1 - seg(p, 0.12, 0.18))
  const lift = easeOut(seg(p, 0.16, 0.3))
  // 2) travel over the card
  const travel = easeOut(seg(p, 0.3, 0.5))
  // 3) the press: accelerates down, hits at 0.64
  const press = easeIn(seg(p, 0.56, 0.64))
  const hold = seg(p, 0.64, 0.68)
  // 4) lift away and leave
  const away = easeOut(seg(p, 0.7, 0.86))

  const x = lerp(lerp(PAD.x, HIT.x, travel), HIT.x + 4.5, away)
  const z = lerp(lerp(PAD.z, HIT.z, travel), HIT.z - 3, away)
  let y = REST_Y - dab * 0.12
  y = lerp(y, HOVER_Y, lift)
  y = lerp(y, CONTACT_Y, press)
  y = lerp(y, HOVER_Y + 5, away)
  // on the way over, the stamp tips forward a little so the inked die
  // catches the light; it straightens before the press
  const tiltX = Math.sin(Math.PI * seg(p, 0.18, 0.5)) * 0.55 * (1 - press)
  const tiltZ = Math.sin(Math.PI * seg(p, 0.3, 0.5)) * -0.18
  const spin = lerp(0, Math.PI * 0.5, travel) + away * 0.4
  const squash = press >= 1 ? 1 - hold * 0.6 : 0
  const inked = seg(p, 0.08, 0.14) * (1 - seg(p, 0.64, 0.7) * 0.5)
  const reveal = easeOut(seg(p, 0.64, 0.8))
  const mark = seg(p, 0.64, 0.66)
  const cam = easeOut(seg(p, 0.74, 0.96))
  return { x, y, z, tiltX, tiltZ, spin, squash, inked, reveal, mark, cam }
}

export function beatAt(p) {
  let k = 0
  for (let i = 0; i < BEATS.length; i++) if (p >= BEATS[i]) k = i
  return k
}

/**
 * Should this device get the WebGL stamp? Needs WebGL, no reduced-motion
 * wish, no data saver, and not a very low-memory phone. Everyone else gets
 * the flat 2D version — same story, no 3D.
 */
export function canRender3D(env = globalThis) {
  try {
    const nav = env.navigator || {}
    if (env.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
    if (nav.connection?.saveData) return false
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 3) return false
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return false
    const c = env.document?.createElement('canvas')
    return !!(c && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}
