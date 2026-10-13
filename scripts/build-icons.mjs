// Builds the favicon set in public/ from src/assets/logo/fetsa-mark.svg:
//   favicon.svg          the mark as is (modern browsers)
//   favicon.ico          16, 32 and 48px PNGs in one ICO (everything else, and /favicon.ico requests)
//   apple-touch-icon.png 180px (iOS home screen)
// Rasterised in Chromium through Playwright, which is already a dev dependency.
//
//   npm run icons
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('..', import.meta.url))
const source = `${root}src/assets/logo/fetsa-mark.svg`
const svg = readFileSync(source, 'utf8')

const browser = await chromium.launch()
const page = await browser.newPage()
const render = async (size) => {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<body style="margin:0;background:transparent">${svg.replace('<svg', `<svg width="${size}" height="${size}"`)}</body>`,
  )
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
}

const icoSizes = [16, 32, 48]
const pngs = []
for (const size of icoSizes) pngs.push(await render(size))
const touch = await render(180)
await browser.close()

// ICO container: a 6-byte header, one 16-byte entry per image, then the PNG data.
const header = Buffer.alloc(6)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(pngs.length, 4)
let offset = 6 + 16 * pngs.length
const entries = pngs.map((png, i) => {
  const entry = Buffer.alloc(16)
  entry.writeUInt8(icoSizes[i], 0)
  entry.writeUInt8(icoSizes[i], 1)
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(offset, 12)
  offset += png.length
  return entry
})

copyFileSync(source, `${root}public/favicon.svg`)
writeFileSync(`${root}public/favicon.ico`, Buffer.concat([header, ...entries, ...pngs]))
writeFileSync(`${root}public/apple-touch-icon.png`, touch)
console.log(
  `icons ok: favicon.svg, favicon.ico (${icoSizes.join('/')}px), apple-touch-icon.png (${(touch.length / 1000).toFixed(1)}KB)`,
)
