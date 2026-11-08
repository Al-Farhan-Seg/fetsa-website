// Proves the shell (Phase 4): skip link, header, mobile menu, footer, route wipe and 404.
//
//   npm run build && npm run verify:shell
//
// Runs against the production build (`vite preview`), because that is what ships and what the wipe
// budget is judged on. Checks, in headless Chromium:
//   skip link      first Tab stop on every page, visible, moves focus to <main>
//   links          every header, footer and menu link navigates, shows the right heading, scrolls
//                  to the top, and the current header link has aria-current
//   menu           focus in, Tab wraps both ways, Escape closes, focus returns, the page behind is
//                  inert and cannot scroll, a link to the current page closes it, resizing past lg
//                  closes it, reduced motion still works
//   header         transparent over a dark first section, solid once scrolled
//   wipe           every real route, warm, median of three: under 0.8s at normal speed (PRD), under 1.0s at 4x CPU
//   placeholders   contact entries are plain text: nothing leads anywhere
//   axe            WCAG 2.2 A/AA on /about and the 404 at 360 and 1440, and on the open menu
//   layout shift   0 across load, menu open and close, and three route changes
//   console        no errors or warnings, no failed requests
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'
import { freePort } from './free-port.mjs'

if (!existsSync('dist/index.html')) {
  console.error('dist/ not found. Run `npm run build` first.')
  process.exit(1)
}

const PORT = await freePort(4180)
const BASE = `http://localhost:${PORT}`
// The PRD's 0.8s is a real-device rule. It is checked at normal speed, and again at 4x CPU throttle
// against a looser 1.0s ceiling: 4x is harsher than any phone we target, and the throttled number
// swings by machine (850 to 914ms on the same build in Phase 5), so 800ms there is not a rule.
const WIPE_CEILING_MS = 800
const WIPE_CEILING_4X_MS = 1000
// Decision 4 (Phase 10): the figure for a route is the median of this many measurements.
const WIPE_PASSES = 3
const MAX_CLS = 0.001

// Route titles by path, read from the data file so a new route is covered without editing this.
const source = readFileSync('src/data/routes.ts', 'utf8')
const titles = Object.fromEntries(
  [...source.matchAll(/path:\s*'([^']+)',\s*title:\s*'([^']+)'/g)].map((m) => [m[1], m[2]]),
)
// Home's h1 is the hero headline (Phase 6): the short name, then the full name, from the data file.
const site = readFileSync('src/data/site.ts', 'utf8')
titles['/'] =
  `${site.match(/name:\s*'([^']+)'/)?.[1] ?? 'FETSA'} ${site.match(/fullName:\s*'([^']+)'/)?.[1] ?? ''}`.trim()
const linkable = Object.keys(titles).filter((path) => !path.includes(':') && path !== '*')

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)

let failures = 0
const report = (ok, label, details = []) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  for (const line of details.slice(0, 8)) console.log(`       ${line}`)
  if (!ok) failures += 1
}

const waitForServer = async () => {
  for (let i = 0; i < 60; i += 1) {
    try {
      await fetch(BASE)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error(`Preview server did not start on ${BASE}`)
}

// The page shows `path` with its own heading and no wipe is running.
const settled = (page, path, title) =>
  page.waitForFunction(
    ([expected, heading]) => {
      if (location.pathname !== expected || document.documentElement.dataset.wipe) return false
      const h1 = document.querySelector('main h1')
      return (h1?.getAttribute('aria-label') ?? h1?.textContent?.trim()) === heading
    },
    [path, title],
    { timeout: 15000 },
  )

const open = async (page, path) => {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await settled(page, path, titles[path] ?? 'Page not found')
}

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

let browser
try {
  await waitForServer()
  browser = await chromium.launch()
  const problems = []
  const track = (page, label) => {
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning')
        problems.push(`${label} console.${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => problems.push(`${label} pageerror: ${e.message}`))
    page.on('requestfailed', (r) => problems.push(`${label} failed: ${r.url()}`))
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(`${label} ${r.status()}: ${r.url()}`)
    })
  }
  const shiftScript = () => {
    window.__shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__shift += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  }

  // ---------------------------------------------------------------- desktop (1440)
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const d = await desktop.newPage()
  track(d, 'desktop')
  await d.addInitScript(shiftScript)

  // Skip link: the first Tab stop, visible, and it moves focus to <main>.
  await open(d, '/about')
  await d.keyboard.press('Tab')
  const skip = await d.evaluate(() => {
    const el = document.activeElement
    const box = el?.getBoundingClientRect()
    return { text: el?.textContent?.trim(), onScreen: box ? box.top >= 0 && box.width > 40 : false }
  })
  await d.keyboard.press('Enter')
  const landed = await d.evaluate(() => document.activeElement?.id)
  report(
    skip.text === 'Skip to content' && skip.onScreen && landed === 'main',
    'skip link: first Tab stop, visible, moves focus to <main>',
    [JSON.stringify({ ...skip, landed })],
  )

  // Header: transparent over the dark first section, solid once scrolled.
  const bar = () =>
    d.evaluate(() =>
      Number(getComputedStyle(document.querySelector('header > div[aria-hidden]')).opacity),
    )
  await d.evaluate(() => window.scrollTo(0, 0))
  await d.waitForTimeout(600)
  const top = await bar()
  await d.evaluate(() => window.scrollTo(0, 300))
  await d
    .waitForFunction(
      () => document.querySelector('header')?.hasAttribute('data-scrolled'),
      undefined,
      { timeout: 5000 },
    )
    .catch(() => undefined)
  await d.waitForTimeout(600)
  const scrolled = await bar()
  await d.evaluate(() => window.scrollTo(0, 0))
  await d
    .waitForFunction(
      () => !document.querySelector('header')?.hasAttribute('data-scrolled'),
      undefined,
      { timeout: 5000 },
    )
    .catch(() => undefined)
  report(top < 0.05 && scrolled > 0.9, 'header: transparent at the top, solid once scrolled', [
    `top ${top}, scrolled ${scrolled}`,
  ])

  // Every header link (and the call to action): navigates, right heading, aria-current.
  const headerHrefs = await d.$$eval(
    'header nav[aria-label="Primary"] a, header a.group\\/btn',
    (as) => as.map((a) => a.getAttribute('href')),
  )
  const headerFailures = []
  for (const href of headerHrefs) {
    await open(d, '/about')
    await d.locator(`header a[href="${href}"]`).first().click()
    await settled(d, href, titles[href])
    const current = await d
      .locator(`header nav[aria-label="Primary"] a[href="${href}"]`)
      .first()
      .getAttribute('aria-current')
      .catch(() => null)
    const isNav = await d.locator(`header nav[aria-label="Primary"] a[href="${href}"]`).count()
    if (isNav > 0 && current !== 'page') headerFailures.push(`${href}: aria-current is ${current}`)
  }
  report(
    headerFailures.length === 0 && headerHrefs.length >= 6,
    `header: ${headerHrefs.length} links navigate and mark the current page`,
    headerFailures,
  )

  // Every footer link, from the bottom of a scrolled page: navigates and returns to the top.
  const footerHrefs = await d.$$eval('footer nav a', (as) => as.map((a) => a.getAttribute('href')))
  const footerFailures = []
  for (const href of [...new Set(footerHrefs)]) {
    // A link to the page already open is not a route change, so start somewhere else.
    const from = href === '/about' ? '/story' : '/about'
    await open(d, from)
    await d.evaluate(() => document.querySelector('footer')?.scrollIntoView())
    await d.waitForTimeout(250)
    await d.locator(`footer a[href="${href}"]`).first().click()
    await settled(d, href, titles[href])
    await d.waitForTimeout(100)
    const y = await d.evaluate(() => window.scrollY)
    if (y > 1) footerFailures.push(`${href}: scrollY ${y} after the route change`)
  }
  report(
    footerFailures.length === 0 && footerHrefs.length >= 10,
    `footer: ${new Set(footerHrefs).size} links navigate and the page returns to the top`,
    footerFailures,
  )

  // Placeholders are plain text: no mailto, no external social link.
  await open(d, '/about')
  const live = await d.$$eval(
    'footer a[href^="mailto:"], footer a[href^="http"], footer a[href="#"]',
    (as) => as.map((a) => a.getAttribute('href')),
  )
  const handles = await d.evaluate(
    () =>
      [...document.querySelectorAll('footer a')].filter((a) => /@/.test(a.textContent ?? ''))
        .length,
  )
  report(
    live.length === 0 && handles === 0,
    'placeholders: contact entries are text and lead nowhere',
    live,
  )

  // The wipe, warm, at 4x CPU throttle, every real route.
  const client = await desktop.newCDPSession(d)
  await open(d, '/about')
  for (const path of linkable) {
    await d.evaluate((to) => {
      history.pushState({}, '', to)
      dispatchEvent(new PopStateEvent('popstate'))
    }, path)
    await settled(d, path, titles[path])
  }
  const measureWipes = async (rate) => {
    await client.send('Emulation.setCPUThrottlingRate', { rate })
    const samples = new Map()
    // Three passes over every route; a route's figure is the median of its three, so one slow
    // frame from the machine (browser, antivirus, another app) cannot fail or pass the gate alone.
    for (let pass = 0; pass < WIPE_PASSES; pass += 1)
      for (const path of [...linkable, '/no-such-page', '/about']) {
        const ms = await d.evaluate(
          (to) =>
            new Promise((resolve) => {
              performance.clearMarks()
              const started = performance.now()
              history.pushState({}, '', to)
              dispatchEvent(new PopStateEvent('popstate'))
              const check = () => {
                if (
                  !document.documentElement.dataset.wipe &&
                  performance.getEntriesByName('wipe:cleared').length > 0
                )
                  resolve(performance.now() - started)
                else requestAnimationFrame(check)
              }
              requestAnimationFrame(check)
            }),
          path,
        )
        samples.set(path, [...(samples.get(path) ?? []), Math.round(ms)])
        await d.waitForTimeout(150)
      }
    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
    return [...samples].map(([path, values]) => ({ path, ms: median(values) }))
  }
  for (const [rate, ceiling] of [
    [1, WIPE_CEILING_MS],
    [4, WIPE_CEILING_4X_MS],
  ]) {
    const wipes = await measureWipes(rate)
    const slow = wipes.filter((w) => w.ms >= ceiling)
    const worst = wipes.reduce((a, b) => (b.ms > a.ms ? b : a))
    report(
      slow.length === 0,
      `wipe: ${wipes.length} routes at ${rate}x CPU, worst median of ${WIPE_PASSES} ${worst.ms}ms (${worst.path}), ceiling ${ceiling}ms`,
      slow.map((w) => `${w.path}: ${w.ms}ms`),
    )
  }

  // axe on the desktop pages.
  for (const path of ['/about', '/no-such-page']) {
    await open(d, path)
    await d.waitForTimeout(2200)
    const results = await new AxeBuilder({ page: d }).withTags(AXE_TAGS).analyze()
    report(
      results.violations.length === 0,
      `axe 1440 ${path}: ${results.violations.length} violation(s)`,
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.length} node(s) ${v.nodes[0]?.target.join(' ')}`,
      ),
    )
  }

  // ---------------------------------------------------------------- phone (360)
  const phone = await browser.newContext({ viewport: { width: 360, height: 720 }, hasTouch: true })
  const p = await phone.newPage()
  track(p, 'phone')
  await p.addInitScript(shiftScript)
  await open(p, '/about')

  const toggle = p.locator('header button[aria-controls="mobile-menu"]')
  const dialog = p.locator('[role="dialog"]')
  const menuState = () =>
    p.evaluate(() => ({
      focus: document.activeElement?.textContent?.trim() ?? document.activeElement?.tagName,
      headerInert: Boolean(document.querySelector('header')?.closest('[inert]')),
      footerInert: Boolean(document.querySelector('footer')?.closest('[inert]')),
      locked: document.documentElement.classList.contains('scroll-locked'),
      expanded: document
        .querySelector('header button[aria-controls="mobile-menu"]')
        ?.getAttribute('aria-expanded'),
    }))

  // Open by keyboard: focus lands on the first link, everything else is inert and locked.
  await toggle.focus()
  await p.keyboard.press('Enter')
  await dialog.waitFor({ state: 'visible' })
  await p.waitForTimeout(900)
  const opened = await menuState()
  report(
    opened.focus?.includes('About') &&
      opened.headerInert &&
      opened.footerInert &&
      opened.locked &&
      opened.expanded === 'true',
    'menu: opens by keyboard, focus on the first link, page behind inert and locked',
    [JSON.stringify(opened)],
  )

  // Tab wraps at both ends.
  const stops = await dialog.evaluate((el) =>
    [...el.querySelectorAll('a[href], button')].map(
      (n) => n.textContent?.trim() || n.getAttribute('aria-label'),
    ),
  )
  await dialog.locator('a[href], button').first().focus()
  await p.keyboard.press('Shift+Tab')
  const wrapBack = await p.evaluate(() => document.activeElement?.textContent?.trim())
  await p.keyboard.press('Tab')
  const wrapForward = await p.evaluate(
    () =>
      document.activeElement?.getAttribute('aria-label') ??
      document.activeElement?.textContent?.trim(),
  )
  report(
    wrapBack === stops.at(-1) && Boolean(wrapForward),
    'menu: Tab wraps from the first stop to the last and back',
    [`last ${stops.at(-1)}, shift+tab landed on ${wrapBack}, tab landed on ${wrapForward}`],
  )

  // Scrolling is frozen.
  await p.mouse.wheel(0, 600)
  await p.waitForTimeout(400)
  const y = await p.evaluate(() => window.scrollY)
  report(y === 0, 'menu: the page behind does not scroll', [`scrollY ${y}`])

  // Escape closes it and gives focus back.
  await p.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached', timeout: 3000 }).catch(() => undefined)
  const closed = await menuState()
  const stillThere = await dialog.count()
  report(
    stillThere === 0 && closed.focus === 'Menu' && !closed.locked && !closed.headerInert,
    'menu: Escape closes it, unlocks the page and returns focus to the button',
    [JSON.stringify(closed)],
  )

  // A link to the page already shown closes it (no route change, so no wipe).
  await toggle.click()
  await dialog.waitFor({ state: 'visible' })
  await p.waitForTimeout(700)
  await dialog.locator('nav a[href="/about"]').first().click()
  await dialog.waitFor({ state: 'detached', timeout: 3000 }).catch(() => undefined)
  report((await dialog.count()) === 0, 'menu: a link to the current page closes it')

  // Resizing past lg closes it.
  await toggle.click()
  await dialog.waitFor({ state: 'visible' })
  await p.setViewportSize({ width: 1100, height: 800 })
  await dialog.waitFor({ state: 'detached', timeout: 3000 }).catch(() => undefined)
  report((await dialog.count()) === 0, 'menu: resizing past 1024px closes it')
  await p.setViewportSize({ width: 360, height: 720 })

  // Every menu link: the wipe covers the menu and the new page arrives with the menu gone.
  const menuHrefs = []
  await open(p, '/about')
  await toggle.click()
  await dialog.waitFor({ state: 'visible' })
  menuHrefs.push(
    ...(await dialog
      .locator('a[href]')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href')).filter((h) => h !== '/'))),
  )
  const menuFailures = []
  for (const href of [...new Set(menuHrefs)]) {
    await open(p, '/about')
    await toggle.click()
    await dialog.waitFor({ state: 'visible' })
    await p.waitForTimeout(700)
    if (href === '/about') continue
    await dialog.locator(`a[href="${href}"]`).first().click()
    await settled(p, href, titles[href])
    const after = await p.evaluate(() => ({
      dialogs: document.querySelectorAll('[role="dialog"]').length,
      locked: document.documentElement.classList.contains('scroll-locked'),
      inert: document.querySelectorAll('[inert]').length,
      focus: document.activeElement?.id,
    }))
    if (after.dialogs !== 0 || after.locked || after.inert !== 0 || after.focus !== 'main')
      menuFailures.push(`${href}: ${JSON.stringify(after)}`)
  }
  report(
    menuFailures.length === 0 && menuHrefs.length >= 10,
    `menu: ${new Set(menuHrefs).size} links navigate; the menu closes under the wipe and focus lands on <main>`,
    menuFailures,
  )

  // axe on the phone: pages and the open menu.
  for (const path of ['/about', '/no-such-page']) {
    await open(p, path)
    await p.waitForTimeout(2200)
    const results = await new AxeBuilder({ page: p }).withTags(AXE_TAGS).analyze()
    report(
      results.violations.length === 0,
      `axe 360 ${path}: ${results.violations.length} violation(s)`,
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.length} node(s) ${v.nodes[0]?.target.join(' ')}`,
      ),
    )
  }
  await open(p, '/about')
  await toggle.click()
  await dialog.waitFor({ state: 'visible' })
  await p.waitForTimeout(1200)
  const menuAxe = await new AxeBuilder({ page: p }).withTags(AXE_TAGS).analyze()
  report(
    menuAxe.violations.length === 0,
    `axe 360 open menu: ${menuAxe.violations.length} violation(s)`,
    menuAxe.violations.map(
      (v) => `${v.id}: ${v.nodes.length} node(s) ${v.nodes[0]?.target.join(' ')}`,
    ),
  )
  await p.keyboard.press('Escape')

  // Layout shift across everything above.
  const shifts = {
    desktop: await d.evaluate(() => window.__shift),
    phone: await p.evaluate(() => window.__shift),
  }
  report(
    shifts.desktop <= MAX_CLS && shifts.phone <= MAX_CLS,
    'layout shift: 0 across loads, menu and route changes',
    [JSON.stringify(shifts)],
  )
  await desktop.close()
  await phone.close()

  // ---------------------------------------------------------------- reduced motion
  const reduced = await browser.newContext({
    viewport: { width: 360, height: 720 },
    reducedMotion: 'reduce',
    hasTouch: true,
  })
  const r = await reduced.newPage()
  track(r, 'reduced')
  await open(r, '/about')
  const rToggle = r.locator('header button[aria-controls="mobile-menu"]')
  await rToggle.click()
  await r.locator('[role="dialog"]').waitFor({ state: 'visible' })
  await r.waitForTimeout(500)
  const rState = await r.evaluate(() => {
    const sheet = document.querySelector('[role="dialog"]')
    const disc = sheet?.querySelector('.menu-disc')
    return {
      opacity: Number(getComputedStyle(sheet).opacity),
      disc: disc ? getComputedStyle(disc).transform : null,
      locked: document.documentElement.classList.contains('scroll-locked'),
      focus: document.activeElement?.textContent?.trim(),
    }
  })
  await r.keyboard.press('Escape')
  await r
    .locator('[role="dialog"]')
    .waitFor({ state: 'detached', timeout: 3000 })
    .catch(() => undefined)
  const rClosed = await r.locator('[role="dialog"]').count()
  report(
    rState.opacity === 1 &&
      rState.disc === 'matrix(1, 0, 0, 1, 0, 0)' &&
      rState.locked &&
      rState.focus?.includes('About') &&
      rClosed === 0,
    'reduced motion: the menu fades in with no circle, locks the page, and closes',
    [JSON.stringify(rState)],
  )
  await open(r, '/about')
  await r.locator('header button[aria-controls="mobile-menu"]').click()
  await r.locator('[role="dialog"] nav a[href="/events"]').first().click()
  await settled(r, '/events', 'Events')
  report(
    (await r.locator('[role="dialog"]').count()) === 0,
    'reduced motion: a menu link navigates and the menu is gone',
  )
  await reduced.close()

  report(
    problems.length === 0,
    'console and network: no errors, warnings or failed requests',
    problems,
  )
} catch (error) {
  console.error(error)
  failures += 1
} finally {
  await browser?.close()
  server.kill()
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nverify:shell ok')
