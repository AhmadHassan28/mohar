// Small pure helpers for scroll-driven motion. Everything is a function of one
// number p in [0, 1] = how far the reader has scrolled through a section.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

/** Map p from the window [a, b] onto [0, 1] (0 before a, 1 after b). */
export const seg = (p, a, b) => clamp((p - a) / (b - a))

/** Linear interpolation. */
export const lerp = (a, b, t) => a + (b - a) * t

/** Ease-out cubic: fast start, gentle landing. */
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3)

/** Ease-in cubic: slow start, hard landing (for the stamp hitting paper). */
export const easeIn = (t) => Math.pow(clamp(t), 3)

/** Which chapter is active, given the chapter start points (sorted). */
export function chapterAt(p, starts) {
  let i = 0
  for (let k = 0; k < starts.length; k++) if (p >= starts[k]) i = k
  return i
}

/**
 * Progress of an element through the viewport, for a tall "pinned" section:
 * 0 when its top reaches the top of the screen, 1 when its bottom reaches the
 * bottom of the screen. Pure so it can be tested without a browser.
 */
export function pinnedProgress(rectTop, rectHeight, viewportH) {
  const travel = rectHeight - viewportH
  if (travel <= 0) return rectTop <= 0 ? 1 : 0
  return clamp(-rectTop / travel)
}

/** Progress of a normal element passing through the viewport (enter → leave). */
export function viewProgress(rectTop, rectHeight, viewportH) {
  return clamp((viewportH - rectTop) / (viewportH + rectHeight))
}
