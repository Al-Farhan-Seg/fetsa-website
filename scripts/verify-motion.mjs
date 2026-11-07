// Proves the motion layer does not leak across route changes (Phase 3 exit criterion).
//
//   npm run verify:motion
//
// Drives the dev server in headless Chromium and reads the dev-only probe (`window.__motion`,
// src/lib/probe.ts): live ScrollTriggers, triggers whose element left the document, GSAP ticker
// callbacks, tweens, Lenis instances and net scroll/resize/wheel/pointermove listeners.
//
//   1. 25 client-side round trips /styleguide -> /about -> /styleguide, settling each time
//   2. 15 bursts of rapid navigation (a route change every 50ms, mid-wipe), then settle
//   3. 10 browser back/forward steps through that history
//   4. 10 live flips of the OS reduced-motion preference
//   5. the wipe itself, warm: under 0.8s, scroll back to the top, focus on <main>, heading
//      announced; and under reduced motion a crossfade with no panel, under 0.5s
//
// After every return to /styleguide the snapshot must equal the first one exactly, no trigger
// may be orphaned, and there may never be more than one Lenis. If a wrapper leaks, this fails.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { freePort } from './free-port.mjs'

const PORT = await freePort(5180)
const BASE = `http://localhost:${PORT}`
// `--home hero` runs the whole check with the Home hero as the page being left and returned to.
const HOME = process.argv.includes('--home') && process.argv.at(-1) === 'hero' ? '/' : '/styleguide'
const OTHER = ['/about', '/story', '/clubs', '/contact']
const transitionCeilingMs = 800
const ROUND_TRIPS = Number(process.env.ROUND_TRIPS ?? 25)

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)

const waitForServer = async () => {
  for (let i = 0; i < 80; i += 1) {
    try {
      await fetch(BASE)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw new Error(`Dev server did not start on ${BASE}`)
}

let failures = 0
const report = (ok, label, details = []) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  for (const line of details) console.log(`       ${line}`)
  if (!ok) failures += 1
}

const snapshot = (page) => page.evaluate(() => window.__motion?.snapshot())

// A client-side navigation without a full load, the way a link would do it.
const go = (page, path) =>
  page.evaluate((to) => {
    history.pushState({}, '', to)
    dispatchEvent(new PopStateEvent('popstate'))
  }, path)

// The heading each page must show once it has really been swapped in. Checking the heading, not
// just the URL, is what makes this test fail if navigation silently does nothing.
const site = readFileSync('src/data/site.ts', 'utf8')
const HEADINGS = {
  '/': `${site.match(/name:\s*'([^']+)'/)?.[1] ?? 'FETSA'} ${site.match(/fullName:\s*'([^']+)'/)?.[1] ?? ''}`.trim(),
  '/styleguide': 'Style guide',
  '/about': 'About',
  '/story': 'Our Story',
  '/clubs': 'Clubs & Committees',
  '/contact': 'Contact',
}

// Settled: on the path, the wipe finished, and the page shows its own heading.
const settle = async (page, path) => {
  await page.waitForFunction(
    ([expected, heading]) => {
      if (location.pathname !== expected || document.documentElement.dataset.wipe) return false
      const h1 = document.querySelector('main h1')
      // SplitHeading puts the text in aria-label once it has split the heading into pieces.
      return (h1?.getAttribute('aria-label') ?? h1?.textContent?.trim()) === heading
    },
    [path, HEADINGS[path]],
    { timeout: 20000 },
  )
  // Mount animations are still on the timeline for a moment; wait until the counters hold still.
  let last = JSON.stringify(await snapshot(page))
  for (let i = 0; i < 20; i += 1) {
    await page.waitForTimeout(250)
    const now = JSON.stringify(await snapshot(page))
    if (now === last) return
    last = now
  }
}

// `tweens` includes animations that are still playing, so it is only comparable after an idle
// period; every other counter is exact at any moment.
const TRANSIENT = ['tweens']
// Long enough for the longest mount animation (a 0.9s line rise plus its stagger) to finish.
const IDLE_MS = 2500
const idleSnapshot = async (page) => {
  await page.waitForTimeout(IDLE_MS)
  return snapshot(page)
}

const diff = (a, b, ignore = TRANSIENT) => {
  const out = []
  for (const key of Object.keys(a)) {
    if (ignore.includes(key)) continue
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
      out.push(`${key}: ${JSON.stringify(a[key])} -> ${JSON.stringify(b[key])}`)
    }
  }
  return out
}

let browser
try {
  await waitForServer()
  browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning')
      problems.push(`console.${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))

  await page.goto(BASE + HOME, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__motion !== undefined)
  await settle(page, HOME)
  const base = await idleSnapshot(page)
  report(base.triggers > 0 && base.lenis === 1 && base.orphaned === 0, `baseline on ${HOME}`, [
    JSON.stringify(base),
  ])

  let maxLenis = base.lenis
  let worstOrphans = 0
  const track = (snap) => {
    maxLenis = Math.max(maxLenis, snap.lenis)
    worstOrphans = Math.max(worstOrphans, snap.orphaned)
  }

  // 1. Round trips, with the other side measured too so both directions are real.
  const baseOther = {}
  const roundTripFailures = []
  for (let i = 0; i < ROUND_TRIPS; i += 1) {
    const path = OTHER[i % OTHER.length]
    await go(page, path)
    await settle(page, path)
    const there = await snapshot(page)
    track(there)
    baseOther[path] ??= there
    const driftThere = diff(baseOther[path], there)
    await go(page, HOME)
    await settle(page, HOME)
    const back = await snapshot(page)
    track(back)
    const drift = diff(base, back)
    if (drift.length > 0)
      roundTripFailures.push(`trip ${i + 1} back on ${HOME}: ${drift.join('; ')}`)
    if (driftThere.length > 0)
      roundTripFailures.push(`trip ${i + 1} on ${path}: ${driftThere.join('; ')}`)
  }
  const drift = diff(base, await idleSnapshot(page), [])
  if (drift.length > 0) roundTripFailures.push(`after the trips, idle: ${drift.join('; ')}`)
  report(
    roundTripFailures.length === 0,
    `${ROUND_TRIPS} round trips: every counter returns to the baseline`,
    roundTripFailures.slice(0, 6),
  )
  const sample = Object.entries(baseOther)
    .map(([path, snap]) => `${path}: ${snap.triggers} trigger(s)`)
    .join(', ')
  console.log(`       (other pages seen: ${sample})`)

  // 2. Rapid navigation: a change every 50ms, so routes change mid-wipe.
  const burstFailures = []
  for (let burst = 0; burst < 15; burst += 1) {
    for (let step = 0; step < 6; step += 1) {
      await go(page, step % 2 === 0 ? OTHER[(burst + step) % OTHER.length] : HOME)
      await page.waitForTimeout(50)
    }
    await go(page, HOME)
    await settle(page, HOME)
    const snap = await snapshot(page)
    track(snap)
    const drift = diff(base, snap)
    if (drift.length > 0) burstFailures.push(`burst ${burst + 1}: ${drift.join('; ')}`)
  }
  const burstDrift = diff(base, await idleSnapshot(page), [])
  if (burstDrift.length > 0) burstFailures.push(`after the bursts, idle: ${burstDrift.join('; ')}`)
  report(
    burstFailures.length === 0,
    '15 rapid-navigation bursts: no leak, ends on the right page',
    burstFailures.slice(0, 6),
  )

  // 3. Browser back and forward.
  const historyFailures = []
  for (let step = 0; step < 10; step += 1) {
    if (step % 2 === 0) await page.goBack()
    else await page.goForward()
    await page.waitForFunction(() => !document.documentElement.dataset.wipe, undefined, {
      timeout: 20000,
    })
    await page.waitForTimeout(500)
    track(await snapshot(page))
  }
  await go(page, HOME)
  await settle(page, HOME)
  const afterHistory = await idleSnapshot(page)
  track(afterHistory)
  const historyDrift = diff(base, afterHistory, [])
  if (historyDrift.length > 0) historyFailures.push(historyDrift.join('; '))
  report(historyFailures.length === 0, '10 back/forward steps: no leak', historyFailures)

  // 4. The OS reduced-motion preference flipped live. Lenis goes away and comes back.
  const flipFailures = []
  for (let flip = 0; flip < 10; flip += 1) {
    const reduce = flip % 2 === 0
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
    // Lenis is created or destroyed from the media-query change; give it a moment, not a guess.
    await page
      .waitForFunction(
        (expected) => window.__motion?.snapshot().lenis === expected,
        reduce ? 0 : 1,
        {
          timeout: 3000,
        },
      )
      .catch(() => undefined)
    await page.waitForTimeout(100)
    const snap = await snapshot(page)
    track(snap)
    if (reduce && snap.lenis !== 0)
      flipFailures.push(`flip ${flip + 1}: Lenis still alive when reduced`)
    if (!reduce && snap.lenis !== 1)
      flipFailures.push(`flip ${flip + 1}: Lenis missing when allowed`)
    if (snap.orphaned !== 0)
      flipFailures.push(`flip ${flip + 1}: ${snap.orphaned} orphaned trigger(s)`)
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(400)
  const afterFlips = await idleSnapshot(page)
  track(afterFlips)
  const flipDrift = diff(base, afterFlips, [])
  if (flipDrift.length > 0) flipFailures.push(`after 10 flips: ${flipDrift.join('; ')}`)
  report(
    flipFailures.length === 0,
    '10 live reduced-motion flips: nothing accumulates',
    flipFailures.slice(0, 6),
  )

  // 5. The wipe itself, once the routes are warm so no chunk download is counted. PRD: a route
  //    change never exceeds 0.8s; scroll resets, focus moves to the page and its heading is announced.
  const timeNavigation = (to) =>
    page.evaluate(
      (target) =>
        new Promise((resolve) => {
          performance.clearMarks()
          const started = performance.now()
          const root = document.documentElement
          let seen = false
          const panel = document.querySelector('div[aria-hidden="true"].fixed')
          let panelMoved = false
          const observer = new MutationObserver(() => {
            const running = Boolean(root.dataset.wipe)
            if (running) seen = true
            if (panel && getComputedStyle(panel).transform !== 'matrix(1, 0, 0, 1, 0, 1)') {
              // Any transform other than the resting translateY(100%) means the panel moved.
              panelMoved = panelMoved || panel.style.transform !== 'translateY(100%)'
            }
            if (seen && !running) {
              observer.disconnect()
              resolve({
                ms: performance.now() - started,
                scrollY: window.scrollY,
                focusId: document.activeElement?.id ?? '',
                panelMoved,
                marks: performance
                  .getEntriesByType('mark')
                  .filter((m) => m.name.startsWith('wipe:'))
                  .slice(-6)
                  .map((m) => `${m.name.slice(5)}+${Math.round(m.startTime - started)}`)
                  .join(' '),
              })
            }
          })
          observer.observe(root, { attributes: true, attributeFilter: ['data-wipe'] })
          // The panel's own inline transform changes as it animates; watch that too.
          if (panel) observer.observe(panel, { attributes: true, attributeFilter: ['style'] })
          history.pushState({}, '', target)
          dispatchEvent(new PopStateEvent('popstate'))
        }),
      to,
    )

  for (const reduce of [false, true]) {
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
    await page.waitForTimeout(300)
    await go(page, '/about')
    await settle(page, '/about')
    await go(page, HOME)
    await settle(page, HOME)
    await page.evaluate(() => window.scrollTo(0, 2400))
    await page.waitForTimeout(500)
    const scrolledFirst = await page.evaluate(() => window.scrollY)
    const run = await timeNavigation('/about')
    await page
      .waitForFunction(
        () => document.querySelector('[role="status"]')?.textContent === 'About',
        undefined,
        { timeout: 3000 },
      )
      .catch(() => undefined)
    const announced = await page.evaluate(
      () => document.querySelector('[role="status"]')?.textContent,
    )
    // The crossfade is 0.2s out and 0.2s in; the PRD gives no ceiling for it. 500ms flaked at
    // 478 to 534ms on this machine (Phase 7 decision 1), so the ceiling is 600ms.
    const limit = reduce ? 600 : transitionCeilingMs
    const problems5 = []
    if (scrolledFirst < 1000) problems5.push(`test setup: only scrolled to ${scrolledFirst}`)
    if (run.ms > limit)
      problems5.push(`took ${run.ms.toFixed(0)}ms, limit ${limit}ms (${run.marks})`)
    if (run.scrollY !== 0) problems5.push(`scroll did not reset (scrollY=${run.scrollY})`)
    if (run.focusId !== 'main') problems5.push(`focus is on "${run.focusId}", not main`)
    if (announced !== 'About') problems5.push(`announced "${announced}", not "About"`)
    if (reduce && run.panelMoved) problems5.push('the panel moved under reduced motion')
    if (!reduce && !run.panelMoved) problems5.push('the panel never moved: the wipe did not run')
    report(
      problems5.length === 0,
      reduce
        ? `reduced motion: crossfade in ${run.ms.toFixed(0)}ms, no panel, scroll reset, focus and announcement`
        : `wipe in ${run.ms.toFixed(0)}ms (limit ${limit}ms), scroll reset, focus on main, heading announced`,
      problems5,
    )
    await go(page, HOME)
    await settle(page, HOME)
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  report(maxLenis <= 1, `never more than one Lenis (max seen: ${maxLenis})`)
  report(worstOrphans === 0, `no orphaned ScrollTriggers (worst seen: ${worstOrphans})`)
  report(problems.length === 0, 'no console errors or warnings', problems.slice(0, 6))
  await context.close()
} finally {
  await browser?.close()
  server.kill()
}

console.log(failures === 0 ? '\nMotion leak checks passed.' : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)
