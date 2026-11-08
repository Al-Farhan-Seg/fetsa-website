// Screenshots routes in headless Chromium and reports console errors, failed requests and overflow.
//
//   npm run shot -- /about /leadership/2026          one or more paths
//   npm run shot -- --widths 360,1440 --full /       widths, full-page capture
//   npm run shot -- --reduced /                      emulate prefers-reduced-motion
//   npm run shot -- --tab 3 /                        press Tab 3 times first (check focus rings)
//   BASE_URL=http://localhost:4173 npm run shot      point at a preview build
//
// Images land in .shots/ (gitignored). Exit code is 1 if any page logged an error.
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  return at === -1 ? fallback : args[at + 1]
}

const widths = option('widths', '360,768,1440').split(',').map(Number)
const full = flag('full')
const reduced = flag('reduced')
const tabs = Number(option('tab', 0))
const flagValues = new Set([option('widths', null), option('tab', null)])
const paths = args.filter((a) => !a.startsWith('--') && !flagValues.has(a))
if (paths.length === 0) paths.push('/')

const candidates = process.env.BASE_URL
  ? [process.env.BASE_URL]
  : ['http://localhost:5173', 'http://localhost:4173']

const reachable = async (url) => {
  try {
    await fetch(url)
    return true
  } catch {
    return false
  }
}

let base
for (const candidate of candidates) {
  if (await reachable(candidate)) {
    base = candidate
    break
  }
}
if (!base) {
  console.error(`No server found at ${candidates.join(' or ')}. Run \`npm run dev\` first.`)
  process.exit(1)
}

mkdirSync('.shots', { recursive: true })
const browser = await chromium.launch()
let failed = false

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width < 600 ? 720 : 900 },
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })

  for (const path of paths) {
    const page = await context.newPage()
    const problems = []
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') {
        problems.push(`console.${m.type()}: ${m.text()}`)
      }
    })
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
    page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`))
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`)
    })

    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)

    for (let i = 0; i < tabs; i += 1) await page.keyboard.press('Tab')

    const info = await page.evaluate(() => ({
      h1: [...document.querySelectorAll('h1')].map((h) => h.textContent),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    }))

    const name =
      (path === '/' ? 'home' : path.replace(/^\//, '').replace(/[/?=&,]/g, '_')) + `-${width}`
    const file = `.shots/${name}${reduced ? '-reduced' : ''}${tabs ? `-tab${tabs}` : ''}.png`
    await page.screenshot({ path: file, fullPage: full })

    if (info.overflow) problems.push('horizontal overflow')
    if (info.h1.length !== 1) problems.push(`expected one h1, found ${info.h1.length}`)

    console.log(
      `${problems.length ? 'FAIL' : 'ok  '} ${width}px ${path}  h1=${JSON.stringify(info.h1)}  -> ${file}`,
    )
    for (const problem of problems) console.log(`       ${problem}`)
    if (problems.length > 0) failed = true
    await page.close()
  }
  await context.close()
}

await browser.close()
process.exit(failed ? 1 : 0)
