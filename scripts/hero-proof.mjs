// Phase 6 proof for the hero sequence: storyboard frames and frame-rate numbers, in headless Chromium.
//   npm run build:device && npm run preview:device   (the meter is dev and device builds only)
//   BASE_URL=http://localhost:4173 npm run proof:hero -- --shots
//   node scripts/hero-proof.mjs [--route /] [--throttle 4] [--only phone|desktop] [--shots]
// It loads the route with ?fps, walks the page with the meter's scroll test (the PRD bar: median
// frame at most 17ms, p95 at most 20ms, jank under 5%, no stall over 50ms) on a phone-sized and a
// desktop-sized viewport, and prints each verdict. With --shots it also saves the sequence at
// 0, 25, 50, 75 and 100% of the pin to .shots/hero-<width>-<percent>.png. Headless 4x CPU is a
// proxy: a real mid-range Android is measured by opening the same URL with ?fps on the phone.
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  return at === -1 ? fallback : (args[at + 1] ?? fallback)
}
const base = process.env.BASE_URL ?? 'http://localhost:4173'
const route = flag('route', '/')
const throttle = Number(flag('throttle', 4))
const shots = args.includes('--shots')

const only = flag('only', '')
const sizes = [
  { name: 'phone', width: 360, height: 720, touch: true },
  { name: 'desktop', width: 1440, height: 900, touch: false },
].filter((size) => only === '' || size.name === only)

const browser = await chromium.launch()
let failed = false
for (const size of sizes) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    hasTouch: size.touch,
    isMobile: size.touch,
  })
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) problems.push(m.text())
  })
  page.on('pageerror', (e) => problems.push(e.message))

  if (shots) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2200)
    const span = size.height * (size.width >= 1024 ? 1.5 : 1)
    for (const percent of [0, 25, 50, 75, 100]) {
      await page.evaluate((y) => window.scrollTo(0, y), (span * percent) / 100)
      await page.waitForTimeout(900)
      await page.screenshot({ path: `.shots/hero-${String(size.width)}-${String(percent)}.png` })
    }
  }

  if (throttle > 1) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  }
  await page.goto(`${base}${route}?fps`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-fps-meter]')
  await page.waitForTimeout(2500)
  await page.getByRole('button', { name: 'Run scroll test' }).click()
  await page.waitForFunction(
    () =>
      /^(PASS|MARGINAL|FAIL)/.test(
        document.querySelector('[data-fps-meter]')?.children[1]?.textContent ?? '',
      ),
    null,
    { timeout: 120000 },
  )
  const line = await page.evaluate(
    () => document.querySelector('[data-fps-meter]')?.children[1]?.children[0]?.textContent,
  )
  console.log(`${size.name} ${String(size.width)}px, ${String(throttle)}x CPU:`, line)
  if (!line?.startsWith('PASS')) failed = true
  if (problems.length > 0) {
    console.log('console problems:', problems)
    failed = true
  }
  await context.close()
}
await browser.close()
process.exit(failed ? 1 : 0)
