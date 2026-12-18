// "Scanner-like" crop: turn a tilted photo of a card into a flat rectangle.

/**
 * Solve A·x = b with Gaussian elimination + partial pivoting.
 * A is n×n (array of rows), b has length n. Returns x.
 */
export function solveLinear(A, b) {
  const n = b.length
  const M = A.map((row, i) => [...row, b[i]]) // augmented matrix
  for (let col = 0; col < n; col++) {
    // pick the row with the largest value in this column (numerical stability)
    let pivot = col
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r
    if (Math.abs(M[pivot][col]) < 1e-12) throw new Error('Singular matrix: corners are in a line')
    ;[M[col], M[pivot]] = [M[pivot], M[col]]
    // eliminate this column from all rows below
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col]
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c]
    }
  }
  // back substitution
  const x = new Array(n).fill(0)
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n]
    for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c]
    x[r] = s / M[r][r]
  }
  return x
}

/**
 * Homography: a 3×3 matrix H that maps any point (x, y) on one plane to (u, v)
 * on another plane (this is exactly what a camera does to a flat card):
 *
 *   u = (h0·x + h1·y + h2) / (h6·x + h7·y + 1)
 *   v = (h3·x + h4·y + h5) / (h6·x + h7·y + 1)
 *
 * 8 unknowns (h8 is fixed to 1). Each corner pair gives 2 equations
 * (multiply out the denominator), so 4 corners give the 8×8 system we solve.
 * src/dst: [{x, y}] × 4, in the same order (TL, TR, BR, BL).
 */
export function computeHomography(src, dst) {
  const A = []
  const b = []
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i]
    const { x: u, y: v } = dst[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }
  const h = solveLinear(A, b)
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1]
}

/** Apply homography H to a point. */
export function applyH(H, x, y) {
  const d = H[6] * x + H[7] * y + H[8]
  return { x: (H[0] * x + H[1] * y + H[2]) / d, y: (H[3] * x + H[4] * y + H[5]) / d }
}

/**
 * Warp raw RGBA pixels. Uses INVERSE mapping: for every output pixel we ask
 * "where did this come from in the photo?" (H maps output -> source), then
 * blend the 4 nearest source pixels (bilinear sampling) for a smooth result.
 * Doing it this way round guarantees no holes in the output.
 */
export function warpPixels(src, sw, sh, H, outW, outH) {
  const out = new Uint8ClampedArray(outW * outH * 4)
  const [a, b, c, d, e, f, g, hh] = H
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const den = g * x + hh * y + 1
      let sx = (a * x + b * y + c) / den
      let sy = (d * x + e * y + f) / den
      if (sx < 0) sx = 0
      if (sy < 0) sy = 0
      if (sx > sw - 1) sx = sw - 1
      if (sy > sh - 1) sy = sh - 1
      const x0 = sx | 0
      const y0 = sy | 0
      const x1 = x0 + 1 < sw ? x0 + 1 : x0
      const y1 = y0 + 1 < sh ? y0 + 1 : y0
      const fx = sx - x0
      const fy = sy - y0
      const i00 = (y0 * sw + x0) * 4
      const i10 = (y0 * sw + x1) * 4
      const i01 = (y1 * sw + x0) * 4
      const i11 = (y1 * sw + x1) * 4
      const o = (y * outW + x) * 4
      for (let k = 0; k < 4; k++) {
        const top = src[i00 + k] + (src[i10 + k] - src[i00 + k]) * fx
        const bot = src[i01 + k] + (src[i11 + k] - src[i01 + k]) * fx
        out[o + k] = top + (bot - top) * fy
      }
    }
  }
  return out
}

/**
 * warpToRect(image, corners, outW, outH) -> canvas.
 * corners are in the image's natural pixel coordinates, order TL, TR, BR, BL.
 * Default output 1712×1080 = ID-card ratio (85.6 × 54 mm).
 */
export function warpToRect(image, corners, outW = 1712, outH = 1080) {
  const iw = image.naturalWidth || image.width
  const ih = image.naturalHeight || image.height
  // Work on a copy of at most 2400px to stay fast on mid-range phones.
  const s = Math.min(1, 2400 / Math.max(iw, ih))
  const sw = Math.round(iw * s)
  const sh = Math.round(ih * s)
  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = sw
  srcCanvas.height = sh
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true })
  sctx.drawImage(image, 0, 0, sw, sh)
  const srcData = sctx.getImageData(0, 0, sw, sh).data

  const dst = [
    { x: 0, y: 0 },
    { x: outW - 1, y: 0 },
    { x: outW - 1, y: outH - 1 },
    { x: 0, y: outH - 1 },
  ]
  const scaled = corners.map((p) => ({ x: p.x * s, y: p.y * s }))
  const H = computeHomography(dst, scaled) // output -> source (inverse mapping)
  const pixels = warpPixels(srcData, sw, sh, H, outW, outH)

  const out = document.createElement('canvas')
  out.width = outW
  out.height = outH
  out.getContext('2d').putImageData(new ImageData(pixels, outW, outH), 0, 0)
  return out
}
