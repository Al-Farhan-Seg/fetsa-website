// Cross-browser smoke test (Phase 10): loads every route of the built site in Firefox and WebKit as
// well as Chromium, on a phone-sized and a desktop viewport, and fails on a console error, an
// uncaught exception, a failed request, sideways overflow, a missing <h1> or a wrong tab title.
// It does not judge motion quality or frame rate: that stays with the real-device pass.
//
//   npm run build   (first)
//   npm run verify:browsers [-- --engines chromium,firefox,webkit]
//
// Needs the browsers installed (`npx playwright install firefox webkit`). Not part of `verify`,
// because it needs engines the other checks do not. Serves dist the way Cloudflare Pages does.
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { createServer } from 'vite'

import { freePort } from './free-port.mjs'
import { startPagesServer } from './pages-server.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const at = args.indexOf('--engines')
const wanted = (at === -1 ? 'chromium,firefox,webkit' : args[at + 1]).split(',')
const engines = { chromium, firefox, webkit }
const viewports = [
  { name: '360', width: 360, height: 740 },
  { name: '1440', width: 1440, height: 900 },
]

const vite = await createServer({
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
  entries = (await vite.ssrLoadModule('/src/lib/seo/entries.ts')).buildSeoEntries({})
} finally {
  await vite.close()
}
// Every page, plus one address that does not exist (it must show the not-found page).
const targets = [
  ...entries
    .filter((entry) => entry.path !== '/404.html')
    .map((entry) => ({ path: entry.path, title: entry.title })),
  { path: '/no-such-page', title: 'Page not found | FETSA' },
]

const port = await freePort(4600)
const server = await startPagesServer(join(root, 'dist'), port)
let failures = 0
const fail = (message) => {
  failures += 1
  console.log(`FAIL ${message}`)
}

for (const name of wanted) {
  const engine = engines[name]
  if (!engine) {
    fail(`unknown engine ${name}`)
    continue
  }
  let browser
  try {
    browser = await engine.launch()
  } catch (error) {
    fail(`${name}: could not start (${String(error.message).split('\n')[0]})`)
    continue
  }
  let bad = 0
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 700 })
    for (const target of targets) {
      const page = await context.newPage()
      const problems = []
      page.on('console', (message) => {
        // The not-found address is answered with a real 404, which the browser logs by itself.
        if (target.path === '/no-such-page' && /status of 404/.test(message.text())) return
        if (message.type() === 'error' || message.type() === 'warning')
          problems.push(`console.${message.type()}: ${message.text().slice(0, 140)}`)
      })
      page.on('pageerror', (error) => problems.push(`exception: ${error.message.slice(0, 140)}`))
      page.on('requestfailed', (request) =>
        problems.push(`request failed: ${request.url().replace(/^https?:\/\/[^/]+/, '')}`),
      )
      await page.goto(`http://localhost:${port}${target.path}`, { waitUntil: 'networkidle' })
      await page
        .waitForSelector('h1', { timeout: 8000 })
        .catch(() => problems.push('no <h1> within 8s'))
      await page.waitForTimeout(1200)
      const title = await page.title()
      if (title !== target.title) problems.push(`title is "${title}", want "${target.title}"`)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      if (overflow > 1) problems.push(`sideways overflow of ${overflow}px`)
      if (problems.length > 0) {
        bad += 1
        fail(`${name} ${viewport.name} ${target.path}: ${problems.join('; ')}`)
      }
      await page.close()
    }
    await context.close()
  }
  if (bad === 0)
    console.log(
      `ok   ${name}: ${targets.length} routes at 360 and 1440, no errors, overflow or wrong titles`,
    )
  await browser.close()
}

server.close()
if (failures > 0) {
  console.log(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nCross-browser checks passed.')
process.exit(0)
