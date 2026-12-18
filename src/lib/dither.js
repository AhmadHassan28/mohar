// Atkinson dithering: turns a picture into black-and-white dots, the way a
// cheap photostat machine does. Pure function over RGBA pixels, so it is
// easy to test and runs fully offline.

/**
 * @param {Uint8ClampedArray} rgba  pixels (length w*h*4)
 * @param {number} w
 * @param {number} h
 * @param {{ threshold?: number, contrast?: number }} [opts]
 * @returns {Uint8Array} one byte per pixel: 1 = ink (dark), 0 = paper
 */
export function atkinson(rgba, w, h, { threshold = 128, contrast = 1.25 } = {}) {
  const g = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const y = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]
    g[i] = (y - 128) * contrast + 128
  }
  const out = new Uint8Array(w * h)
  const spread = [
    [1, 0],
    [2, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
    [0, 2],
  ]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const old = g[i]
      const ink = old < threshold
      out[i] = ink ? 1 : 0
      const err = (old - (ink ? 0 : 255)) / 8
      for (const [dx, dy] of spread) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < w && ny < h) g[ny * w + nx] += err
      }
    }
  }
  return out
}

/** Draws a source canvas/image as a toner-on-paper photostat canvas. */
export function photostat(source, width, { ink = [28, 27, 34], paper = [251, 250, 246] } = {}) {
  const sw = source.width
  const sh = source.height
  const height = Math.round((width * sh) / sw)
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const ctx = c.getContext('2d')
  ctx.drawImage(source, 0, 0, width, height)
  const img = ctx.getImageData(0, 0, width, height)
  const bits = atkinson(img.data, width, height)
  for (let i = 0; i < bits.length; i++) {
    const col = bits[i] ? ink : paper
    img.data[i * 4] = col[0]
    img.data[i * 4 + 1] = col[1]
    img.data[i * 4 + 2] = col[2]
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c
}
