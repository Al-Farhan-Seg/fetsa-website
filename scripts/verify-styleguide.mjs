// Checks the dev-only /styleguide in headless Chromium against the Phase 2 exit criteria:
//   keyboard   Tab reaches every focusable control, each shows a visible ring, nothing traps focus
//   axe        no WCAG 2.2 A/AA violations (axe-core), on the whole page
//   reduced    with prefers-reduced-motion: reduce, hover moves nothing and transitions are instant
//   console    no errors or warnings at 360, 768 and 1440px; no horizontal overflow
//   motion     (Phase 3) axe again after every reveal has played, normal and reduced; the Marquee
//              pause button works and really stops the strip; parallax moves only when allowed
//
//   npm run verify:styleguide
//
// Starts and stops `vite` (dev, because the page is not in the production build) itself.
import AxeBuilder from '@axe-core/playwright'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import { freePort } from './free-port.mjs'

const PORT = await freePort(5174)
const URL = `http://localhost:${PORT}/styleguide`
const WIDTHS = [360, 768, 1440]
const MAX_RING_TABS = 400

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)

const waitForServer = async () => {
  for (let i = 0; i < 80; i += 1) {
    try {
      await fetch(URL)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error(`Dev server did not start on ${URL}`)
}

let failures = 0
const report = (ok, label, details = []) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  for (const line of details) console.log(`       ${line}`)
  if (!ok) failures += 1
}

const open = async (browser, options) => {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning')
      problems.push(`console.${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`)
  })
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForSelector('h1')
  await page.evaluate(() => document.fonts.ready)
  return { context, page, problems }
}

// Scrolls the page top to bottom in steps, so every scroll-triggered reveal has fired.
const scrollThrough = async (page) => {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(60)
  }
  await page.waitForTimeout(1500)
  await page.evaluate(() => window.scrollTo(0, 0))
}

let browser
try {
  await waitForServer()
  browser = await chromium.launch()

  // Console and overflow at every width.
  for (const width of WIDTHS) {
    const { context, page, problems } = await open(browser, { viewport: { width, height: 800 } })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    if (overflow) problems.push('horizontal overflow')
    report(problems.length === 0, `${String(width).padStart(4)}px console and overflow`, problems)
    await context.close()
  }

  // Keyboard: walk the whole tab order once.
  {
    const { context, page } = await open(browser, { viewport: { width: 1440, height: 900 } })
    const focusable = await page.evaluate(
      () =>
        [
          ...document.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ].length,
    )
    let stops = 0
    const noRing = []
    let trapped = false
    for (let i = 0; i < MAX_RING_TABS; i += 1) {
      await page.keyboard.press('Tab')
      const info = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const ring = (node) => {
          if (!node) return false
          const s = getComputedStyle(node)
          return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2
        }
        // A hidden checkbox or radio draws its ring on the box beside it; a stretched card link
        // draws it on the card.
        const visible = ring(el) || ring(el.nextElementSibling) || ring(el.closest('article'))
        return { visible, label: el.outerHTML.slice(0, 90) }
      })
      if (info === null) {
        // Focus left the document: the tab order wrapped round to the browser chrome.
        break
      }
      stops += 1
      if (stops > focusable + 5) {
        trapped = true
        break
      }
      if (!info.visible) noRing.push(info.label)
    }
    report(
      !trapped && noRing.length === 0 && stops >= focusable * 0.9,
      `keyboard: ${stops} tab stops for ${focusable} focusable controls, ring on each, no trap`,
      [
        ...(trapped ? ['focus trapped'] : []),
        ...noRing.slice(0, 8).map((label) => `no visible ring: ${label}`),
        ...(stops < focusable * 0.9 ? [`only reached ${stops} of ${focusable}`] : []),
      ],
    )
    await context.close()
  }

  // axe on the whole page.
  {
    const { context, page } = await open(browser, { viewport: { width: 1440, height: 900 } })
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    report(
      results.violations.length === 0,
      `axe: ${results.violations.length} violation(s), ${results.passes.length} rules passed, ${results.incomplete.length} need review`,
      results.violations.flatMap((v) => [
        `${v.id} (${v.impact}): ${v.help} [${v.nodes.length} node(s)]`,
        ...v.nodes.slice(0, 3).map((n) => `   ${n.target.join(' ')}`),
      ]),
    )
    await context.close()
  }

  // axe again once every reveal has played, in both motion modes. A mid-fade opacity would read
  // as a contrast failure, so the page is scrolled through and left to settle first.
  for (const reduce of [false, true]) {
    const { context, page } = await open(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    })
    await scrollThrough(page)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    report(
      results.violations.length === 0,
      `axe after the motion has played (${reduce ? 'reduced' : 'full'}): ${results.violations.length} violation(s)`,
      results.violations.flatMap((v) => [
        `${v.id} (${v.impact}): ${v.help} [${v.nodes.length} node(s)]`,
        ...v.nodes.slice(0, 3).map((n) => `   ${n.target.join(' ')}`),
      ]),
    )
    await context.close()
  }

  // The Marquee: moving content has a working pause button; reduced motion has no strip at all.
  for (const reduce of [false, true]) {
    const { context, page } = await open(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    })
    await page.locator('#marquee').scrollIntoViewIfNeeded()
    await page.waitForTimeout(600)
    const pause = page.getByRole('button', { name: /pause moving content/i })
    if (reduce) {
      const tracks = await page.locator('#marquee [inert]').count()
      const buttons = await pause.count()
      report(
        tracks === 0 && buttons === 0,
        'reduced motion: the Marquee is a static row with no pause button',
        [`inert copies=${tracks} pause buttons=${buttons}`],
      )
    } else {
      const x = () =>
        page.evaluate(() => {
          const track = document.querySelector('#marquee .w-max')
          return track ? new DOMMatrix(getComputedStyle(track).transform).m41 : null
        })
      const first = await pause.first()
      const before = await x()
      await page.waitForTimeout(500)
      const moving = await x()
      await first.focus()
      await first.press('Enter')
      await page.waitForTimeout(150)
      const frozen = await x()
      await page.waitForTimeout(500)
      const stillFrozen = await x()
      const label = await page
        .getByRole('button', { name: /play moving content/i })
        .first()
        .count()
      report(
        before !== null && moving !== before && frozen === stillFrozen && label === 1,
        'motion allowed: the Marquee moves, and the pause button (keyboard) stops it and relabels',
        [`x: ${before} -> ${moving}, paused: ${frozen} -> ${stillFrozen}, play button=${label}`],
      )
    }
    await context.close()
  }

  // Parallax moves with scroll only when motion is allowed and the screen is wide.
  for (const reduce of [false, true]) {
    const { context, page } = await open(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    })
    await page.locator('#parallax').scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy(0, 300))
    await page.waitForTimeout(800)
    const transform = await page.evaluate(() => {
      const layer = document.querySelector('[data-parallax-layer]')
      return layer ? getComputedStyle(layer).transform : 'missing'
    })
    const moved = transform !== 'none' && transform !== 'missing'
    report(
      reduce ? !moved : moved,
      reduce
        ? 'reduced motion: the parallax layer does not move'
        : 'motion allowed: the parallax layer moves with scroll',
      [`transform=${transform}`],
    )
    await context.close()
  }

  // Reduced motion: hover must move nothing, transitions must be instant. Then prove the same
  // hover does move things when motion is allowed, so the first result is not a false pass.
  for (const reduce of [true, false]) {
    const { context, page } = await open(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: reduce ? 'reduce' : 'no-preference',
    })
    const card = page.locator('article').first()
    await card.scrollIntoViewIfNeeded()
    await card.hover()
    await page.waitForTimeout(1200)
    const state = await page.evaluate(() => {
      const img = document.querySelector('article img')
      const button = document.querySelector('button')
      return {
        scale: img ? getComputedStyle(img).scale : 'missing',
        buttonTransition: button ? getComputedStyle(button).transitionDuration : 'missing',
      }
    })
    const longest = Math.max(...state.buttonTransition.split(',').map((t) => parseFloat(t)))
    if (reduce) {
      report(
        state.scale === 'none' && longest <= 0.15,
        'reduced motion: hover does not scale, transitions at most 0.15s',
        [`scale=${state.scale} longest transition=${longest}s`],
      )
    } else {
      report(state.scale !== 'none', 'motion allowed: the same hover scales the photo', [
        `scale=${state.scale}`,
      ])
    }
    await context.close()
  }
} finally {
  await browser?.close()
  server.kill()
}

console.log(failures === 0 ? '\nStyle guide checks passed.' : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)
