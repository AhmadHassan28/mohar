// Renders the stamp icon SVG to PNGs (192, 512, apple 180) using the
// pre-installed Playwright Chromium. Run once: npm run icons
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright') // uses NODE_PATH or a local install
import { writeFileSync, mkdirSync } from 'node:fs'

const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
<rect width="512" height="512" fill="#0F5132"/>
<g transform="rotate(-12 256 256)">
<circle cx="256" cy="256" r="178" fill="#B42318"/>
<circle cx="256" cy="256" r="150" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="22 14"/>
<text x="256" y="300" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="132" fill="#fff">M</text>
<text x="256" y="365" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="40" letter-spacing="6" fill="#fff">MOHAR</text>
</g></svg>`

mkdirSync('public/icons', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0">${svg(size)}</body></html>`)
  writeFileSync(`public/icons/${name}`, await page.screenshot({ type: 'png' }))
}
await browser.close()
console.log('icons written')
