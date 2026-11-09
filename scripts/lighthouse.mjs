// Lighthouse on every route, mobile (simulated 4G and throttled CPU, Lighthouse's default), against a
// built site served like Cloudflare Pages, median of N runs per route (Phase 10, decision 5).
//
//   npm run build            (first)
//   npm run lighthouse -- [--runs 3] [--routes /,/about] [--out .lighthouseci/results.json]
//
// It copies dist to a temp folder and prerenders that copy as an indexable site on the preview's own
// address, so the SEO category measures what launch will serve (the default build is noindex, which
// Lighthouse correctly marks down). Lighthouse is fetched on demand with `npx` at a pinned version:
// it is a measuring tool, not a project dependency. It drives the Chromium that Playwright installed.
// Run it on a quiet machine: other work running at the same time moves the numbers.
import { spawn, spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

import { freePort } from './free-port.mjs'
import { startPagesServer } from './pages-server.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const LIGHTHOUSE = `lighthouse@${process.env.LIGHTHOUSE_VERSION ?? '13.6.0'}`
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at === -1 ? fallback : args[at + 1]
}
const runs = Number(option('--runs', '3'))
const out = join(root, option('--out', '.lighthouseci/results.json'))
const DEFAULT_ROUTES = [
  '/',
  '/about',
  '/story',
  '/leadership',
  '/clubs',
  '/events',
  '/events/ict-fest-2025',
  '/gallery',
  '/resources',
  '/news',
  '/get-involved',
  '/shop',
  '/contact',
  '/404.html',
]
const routes = option('--routes', '') ? option('--routes', '').split(',') : DEFAULT_ROUTES

const port = await freePort(4300)
const site = `http://localhost:${port}`
const copy = mkdtempSync(join(tmpdir(), 'fetsa-lh-'))
cpSync(join(root, 'dist'), copy, { recursive: true })
const pre = spawnSync(process.execPath, [join(root, 'scripts/prerender.mjs'), '--dist', copy], {
  cwd: root,
  env: { ...process.env, VITE_SITE_URL: site, VITE_INDEXABLE: 'true' },
  encoding: 'utf8',
})
if (pre.status !== 0) {
  console.error(pre.stderr || pre.stdout)
  process.exit(1)
}

const preview = await startPagesServer(copy, port)
const stop = () => {
  preview.close()
  rmSync(copy, { recursive: true, force: true })
}
process.on('exit', stop)

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'
const sh = (command) => spawnSync(command, { shell: true, encoding: 'utf8' }).stdout.trim()

// Fetch the pinned Lighthouse once through npx, then run its CLI with node itself: no shell, so
// the arguments reach it exactly as written (cmd.exe splits an unquoted flag with a space in it).
spawnSync(npx, ['--yes', LIGHTHOUSE, '--version'], { shell: true, encoding: 'utf8' })
const npxCache = join(sh('npm config get cache'), '_npx')
const version = LIGHTHOUSE.split('@')[1]
const cli = readdirSync(npxCache)
  .map((entry) => join(npxCache, entry, 'node_modules', 'lighthouse'))
  .find((dir) => {
    try {
      return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version === version
    } catch {
      return false
    }
  })
if (!cli) {
  console.error(`Could not find ${LIGHTHOUSE} in ${npxCache}`)
  process.exit(1)
}
const env = { ...process.env, CHROME_PATH: chromium.executablePath() }
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
const results = []
// Full reports are kept next to the summary (git-ignored) so a low score can be read, not guessed at.

for (const route of routes) {
  const runsForRoute = []
  for (let run = 0; run < runs; run += 1) {
    const name = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')
    const file = join(dirname(out), 'reports', `${name}-${String(run)}.json`)
    mkdirSync(dirname(file), { recursive: true })
    // Asynchronous on purpose: the page server lives in this process, and a blocking spawn would
    // stop it answering while Lighthouse loads the page.
    const result = await new Promise((resolve) => {
      const child = spawn(
        process.execPath,
        [
          join(cli, 'cli', 'index.js'),
          `${site}${route}`,
          '--output=json',
          `--output-path=${file}`,
          '--only-categories=performance,accessibility,best-practices,seo',
          '--chrome-flags=--headless=new --no-sandbox',
          '--quiet',
        ],
        { cwd: root, env },
      )
      let text = ''
      child.stdout.on('data', (chunk) => (text += String(chunk)))
      child.stderr.on('data', (chunk) => (text += String(chunk)))
      child.on('close', (status) => resolve({ status, stdout: text, stderr: '' }))
    })
    if (result.status !== 0) {
      console.error(
        `lighthouse failed on ${route}: ${(result.stderr || result.stdout).slice(-400)}`,
      )
      continue
    }
    const report = JSON.parse(readFileSync(file, 'utf8'))
    const score = (id) => Math.round((report.categories[id]?.score ?? 0) * 100)
    runsForRoute.push({
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
      lcp: report.audits['largest-contentful-paint'].numericValue,
      tbt: report.audits['total-blocking-time'].numericValue,
      cls: report.audits['cumulative-layout-shift'].numericValue,
      fcp: report.audits['first-contentful-paint'].numericValue,
      bytes: report.audits['total-byte-weight'].numericValue,
      finalUrl: report.finalDisplayedUrl,
    })
  }
  if (runsForRoute.length === 0) continue
  const pick = (key) => median(runsForRoute.map((entry) => entry[key]))
  const row = {
    route,
    runs: runsForRoute.length,
    performance: pick('performance'),
    performanceRuns: runsForRoute.map((entry) => entry.performance),
    accessibility: pick('accessibility'),
    bestPractices: pick('bestPractices'),
    seo: pick('seo'),
    lcpSeconds: Number((pick('lcp') / 1000).toFixed(2)),
    tbtMs: Math.round(pick('tbt')),
    cls: Number(pick('cls').toFixed(3)),
    weightKB: Math.round(pick('bytes') / 1000),
  }
  results.push(row)
  console.log(
    `${route.padEnd(24)} perf ${String(row.performance).padStart(3)} (${row.performanceRuns.join('/')})  a11y ${row.accessibility}  bp ${row.bestPractices}  seo ${row.seo}  LCP ${row.lcpSeconds}s  TBT ${row.tbtMs}ms  CLS ${row.cls}  ${row.weightKB}KB`,
  )
}

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, `${JSON.stringify({ site, runs, results }, null, 2)}\n`)
console.log(`\nwrote ${out.replace(root, '')}`)
stop()
