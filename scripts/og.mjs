// Phase 10 (decision 2): makes the 1200x630 share images that appear when a link is dropped into a
// WhatsApp group, one default (the seal on rust) plus one per event or news post that has a cover
// photo. JPEG, not WebP: some link-preview crawlers read WebP unreliably, so this is the one
// documented exception to the all-WebP rule (OG images only; the 250KB cap still applies).
//
//   npm run og
//
// The images are written to public/og and committed, like the photo ladder, so the production
// build needs no browser. `npm run check:seo` fails when an event or post has no image, or when
// one is stale or over the cap. Needs Chromium through Playwright (already a dev dependency).
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const CAP = 250_000
const TARGET = 210_000

// Colours come from the token file, the only place raw hex lives.
const tokens = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8')
const color = (name) => {
  const match = new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{3,8})`).exec(tokens)
  if (!match) throw new Error(`Token --color-${name} not found in tokens.css`)
  return match[1]
}
const c = {
  top: color('rust-600'),
  bottom: color('rust-900'),
  obsidian: color('obsidian'),
  bone: color('bone'),
  ember: color('ember'),
  stone: color('stone-300'),
}

const fontFace = (family, file, weight) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(
    join(root, 'src/assets/fonts', file),
  ).toString('base64')}) format('woff2')}`
const fonts = [
  fontFace('Archivo', 'archivo-latin-wght-normal.woff2', '100 900'),
  fontFace('IBM Plex Sans', 'ibm-plex-sans-latin-wght-normal.woff2', '100 700'),
  fontFace('IBM Plex Mono', 'ibm-plex-mono-latin-500-normal.woff2', '500'),
].join('')

const seal = readFileSync(join(root, 'src/assets/logo/fetsa-seal-knockout.svg'), 'utf8')
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace('role="img"', 'aria-hidden="true"')

const esc = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const base = `<style>${fonts}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;font-family:'IBM Plex Sans',sans-serif;color:${c.bone}}
svg.seal{display:block}
</style>`

const defaultPage = () => `<!doctype html><html><head><meta charset="utf-8">${base}<style>
body{background:linear-gradient(180deg,${c.top} 0%,${c.bottom} 100%)}
.seal{position:absolute;right:56px;top:86px;width:458px;height:458px}
.name{position:absolute;left:80px;top:210px;font:900 144px/0.9 'Archivo',sans-serif;letter-spacing:-0.03em}
.full{position:absolute;left:84px;top:400px;width:520px;font:500 32px/1.3 'IBM Plex Sans',sans-serif;color:${c.stone}}
.bar{position:absolute;left:84px;top:372px;width:96px;height:6px;background:${c.ember}}
</style></head><body>
<div class="name">FETSA</div><div class="bar"></div>
<div class="full">Faculty of Engineering and Technology Students Association</div>
${seal.replace('<svg', '<svg class="seal"')}
</body></html>`

function coverPage(entry, photoUrl, focal) {
  const [fx, fy] = focal
  return `<!doctype html><html><head><meta charset="utf-8">${base}<style>
body{background:${c.obsidian}}
.photo{position:absolute;inset:0;background:url(${photoUrl}) ${Math.round(fx * 100)}% ${Math.round(fy * 100)}%/cover no-repeat}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 20%,${c.obsidian}f2 100%)}
.seal{position:absolute;left:56px;top:48px;width:104px;height:104px}
.label{position:absolute;left:64px;right:64px;bottom:96px;font:900 76px/1.02 'Archivo',sans-serif;letter-spacing:-0.02em;max-height:160px;overflow:hidden}
.caption{position:absolute;left:66px;bottom:48px;font:500 26px/1 'IBM Plex Mono',monospace;letter-spacing:0.06em;text-transform:uppercase;color:${c.stone}}
.tag{position:absolute;right:64px;bottom:48px;font:800 26px/1 'Archivo',sans-serif;letter-spacing:0.08em;color:${c.ember}}
</style></head><body>
<div class="photo"></div><div class="scrim"></div>
${seal.replace('<svg', '<svg class="seal"')}
<div class="label">${esc(entry.og.label)}</div>
<div class="caption">${esc(entry.og.caption ?? '')}</div><div class="tag">FETSA</div>
</body></html>`
}

const runtime = JSON.parse(
  readFileSync(join(root, 'src/assets/images/photos/runtime.json'), 'utf8'),
)
const record = (slug) => {
  const photo = runtime.photos.find((entry) => entry.slug === slug)
  if (!photo) throw new Error(`Unknown photo slug: ${slug}`)
  return photo
}

const server = await createServer({
  root,
  // Its own cache folder: sharing the dev server's would mark that cache outdated (a 504 on its next load).
  cacheDir: join(root, 'node_modules', '.vite-node'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
})
let entries
try {
  const seo = await server.ssrLoadModule('/src/lib/seo/entries.ts')
  entries = seo.buildSeoEntries({})
} finally {
  await server.close()
}

// One job per distinct image path.
const jobs = new Map()
for (const entry of entries) if (!jobs.has(entry.og.path)) jobs.set(entry.og.path, entry)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
const wanted = new Set()

for (const [path, entry] of jobs) {
  const file = join(root, 'public', path)
  wanted.add(file)
  mkdirSync(dirname(file), { recursive: true })
  let html
  if (entry.og.cover) {
    const photo = record(entry.og.cover)
    const source = join(root, 'src/assets/images/photos', `${photo.slug}-lg.webp`)
    if (!existsSync(source)) throw new Error(`Missing photo file ${source}`)
    const url = `data:image/webp;base64,${readFileSync(source).toString('base64')}`
    html = coverPage(entry, url, photo.focal ?? [0.5, 0.5])
  } else {
    html = defaultPage()
  }
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  let bytes
  for (let quality = 86; quality >= 50; quality -= 6) {
    bytes = await page.screenshot({ type: 'jpeg', quality })
    if (bytes.length <= TARGET) break
  }
  if (bytes.length > CAP) throw new Error(`${path}: ${bytes.length} bytes is over the ${CAP} cap`)
  writeFileSync(file, bytes)
  console.log(`og: ${path}  ${(bytes.length / 1000).toFixed(0)}KB`)
}
await browser.close()

// Drop images nothing asks for any more (a removed event or post).
const sweep = (dir) => {
  if (!existsSync(dir)) return
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, item.name)
    if (item.isDirectory()) {
      sweep(full)
      if (readdirSync(full).length === 0) rmSync(full, { recursive: true })
    } else if (!wanted.has(full) && statSync(full).isFile()) {
      rmSync(full)
      console.log(`og: removed ${full.replace(root, '')}`)
    }
  }
}
sweep(join(root, 'public', 'og'))
