// Loads every route from src/data/routes.ts in headless Chromium, on the production build, at
// 360, 768 and 1440px. Fails on: wrong or missing h1, not exactly one <main>, horizontal overflow,
// console errors or warnings, failed or 4xx requests, and layout shift above 0.001.
//
//   npm run build && npm run verify:routes
//
// Starts and stops `vite preview` itself. Needs dist/ to exist.
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const PORT = 4173
const BASE = `http://localhost:${PORT}`
const WIDTHS = [360, 768, 1440]
const MAX_CLS = 0.001

if (!existsSync('dist/index.html')) {
  console.error('dist/ not found. Run `npm run build` first.')
  process.exit(1)
}

// Read routes from the data file so a new route is covered without editing this script.
const source = readFileSync('src/data/routes.ts', 'utf8')
const routes = [...source.matchAll(/path:\s*'([^']+)',\s*title:\s*'([^']+)'/g)].map((match) => ({
  title: match[2],
  url: match[1]
    .replace(':year', '2026')
    .replace(':slug', 'sample-slug')
    .replace(/^\*$/, '/no-such-page'),
}))
// Home's h1 is the hero headline (Phase 6): the short name, then the full name, from the data file.
const site = readFileSync('src/data/site.ts', 'utf8')
const home = routes.find((route) => route.url === '/')
if (home) {
  home.title =
    `${site.match(/name:\s*'([^']+)'/)?.[1] ?? 'FETSA'} ${site.match(/fullName:\s*'([^']+)'/)?.[1] ?? ''}`.trim()
}
// Leadership is one page for every year (Phase 7): its h1 is "Leadership", not the route-table title.
const leadershipYear = routes.find(
  (route) => route.url.startsWith('/leadership/:') || /\/leadership\/\d{4}/.test(route.url),
)
const leadershipPage = routes.find((route) => route.url === '/leadership')
if (leadershipYear && leadershipPage) leadershipYear.title = leadershipPage.title
// Event detail (Phase 8): an address with no event shows "Event not found"; a real event shows its title.
const pagesSource = readFileSync('src/data/pages.ts', 'utf8')
const eventDetail = routes.find((route) => route.url.startsWith('/events/'))
if (eventDetail)
  eventDetail.title = pagesSource.match(/notFoundTitle:\s*'([^']+)'/)?.[1] ?? 'Event not found'
// News article (Phase 9): no post exists yet, so an address shows "Post not found".
const newsArticle = routes.find((route) => route.url.startsWith('/news/'))
if (newsArticle)
  newsArticle.title =
    pagesSource.match(/article:\s*\{[\s\S]*?notFoundTitle:\s*'([^']+)'/)?.[1] ?? 'Post not found'
for (const match of readFileSync('src/data/events.ts', 'utf8').matchAll(
  /slug:\s*'([^']+)',\s*title:\s*'([^']+)'/g,
))
  routes.push({ title: match[2], url: `/events/${match[1]}` })
if (routes.length === 0) {
  console.error('No routes parsed from src/data/routes.ts')
  process.exit(1)
}
// A trailing slash must resolve to the same page (PRD: no trailing slashes in canonical URLs).
routes.push({
  title: routes.find((r) => r.url === '/leadership')?.title ?? 'Leadership',
  url: '/leadership/',
})

// The style guide is dev-only (PRD Phase 2): in production /styleguide must be the 404 page, and
// nothing of it may be in dist.
routes.push({
  title: routes.find((r) => r.url === '/no-such-page')?.title ?? 'Page not found',
  url: '/styleguide',
})
const shipped = readdirSync('dist/assets')
  .filter((file) => file.endsWith('.js'))
  .map((file) => ({ file, text: readFileSync(`dist/assets/${file}`, 'utf8') }))
const leaked = shipped.filter(
  ({ file, text }) =>
    /styleguide/i.test(file) ||
    text.includes('Sample content for judging the system') ||
    // Phase 8 dev-only fixtures and the form mock must not ship either.
    text.includes('(fixture)') ||
    text.includes('formmock'),
)
if (leaked.length > 0) {
  console.error(
    `Dev-only code (style guide, fixtures or the form mock) is in the production build: ${leaked.map((l) => l.file).join(', ')}`,
  )
  process.exit(1)
}

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'],
  {
    stdio: 'ignore',
  },
)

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

let failures = 0
let browser

try {
  await waitForServer()
  browser = await chromium.launch()

  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 800 } })

    for (const { title, url } of routes) {
      const page = await context.newPage()
      const problems = []
      page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning')
          problems.push(`console.${m.type()}: ${m.text()}`)
      })
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
      page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`))
      page.on('response', (r) => {
        if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`)
      })
      await page.addInitScript(() => {
        window.__cls = 0
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            if (!entry.hadRecentInput) window.__cls += entry.value
        }).observe({ type: 'layout-shift', buffered: true })
      })

      await page.goto(BASE + url, { waitUntil: 'networkidle' })
      await page.waitForSelector('h1')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(250)

      const result = await page.evaluate(() => ({
        h1: [...document.querySelectorAll('h1')].map(
          (h) => h.getAttribute('aria-label') ?? h.textContent,
        ),
        mains: document.querySelectorAll('main').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        cls: window.__cls,
      }))

      if (result.h1.length !== 1) problems.push(`expected one h1, found ${result.h1.length}`)
      else if (result.h1[0] !== title) problems.push(`h1 is "${result.h1[0]}", expected "${title}"`)
      if (result.mains !== 1) problems.push(`expected one <main>, found ${result.mains}`)
      if (result.overflow) problems.push('horizontal overflow')
      if (result.cls > MAX_CLS) problems.push(`layout shift ${result.cls.toFixed(4)}`)

      console.log(
        `${problems.length ? 'FAIL' : 'ok  '} ${String(width).padStart(4)}px ${url}  cls=${result.cls.toFixed(4)}`,
      )
      for (const problem of problems) console.log(`       ${problem}`)
      failures += problems.length
      await page.close()
    }
    await context.close()
  }
} finally {
  await browser?.close()
  server.kill()
}

console.log(
  failures === 0
    ? `\nAll ${routes.length * WIDTHS.length} route checks passed.`
    : `\n${failures} problem(s).`,
)
process.exit(failures === 0 ? 0 : 1)
