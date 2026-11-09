// Proves the SEO output in the mode the default build does not cover (Phase 10). The default build
// is noindex with no domain; launch is indexable with one. This copies dist to a temp folder, runs
// the prerender and the gate over the copy with a test domain and VITE_INDEXABLE=true, and checks
// the structured data builders with synthetic records (an event with a venue, a cabinet year, a
// news post), which the real data does not have yet. Needs dist/ (run after build).
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const SITE = 'https://fetsa.test'
let failures = 0
const ok = (message) => console.log(`ok   ${message}`)
const bad = (message) => {
  failures += 1
  console.log(`FAIL ${message}`)
}
const check = (condition, message) => (condition ? ok(message) : bad(message))

if (!existsSync(join(root, 'dist', 'index.html'))) {
  console.error('dist/ not found: run `npm run build` first.')
  process.exit(1)
}

// 1. Indexable build on a copy of dist.
const copy = mkdtempSync(join(tmpdir(), 'fetsa-seo-'))
try {
  cpSync(join(root, 'dist'), copy, { recursive: true })
  const env = { ...process.env, VITE_SITE_URL: SITE, VITE_INDEXABLE: 'true' }
  const run = (script) =>
    spawnSync(process.execPath, [join(root, 'scripts', script), '--dist', copy], {
      cwd: root,
      env,
      encoding: 'utf8',
    })
  const pre = run('prerender.mjs')
  check(pre.status === 0, `indexable prerender runs (${pre.stdout.trim() || pre.stderr.trim()})`)
  const gate = run('check-seo.mjs')
  check(
    gate.status === 0,
    `check:seo passes on the indexable build (${(gate.stdout || gate.stderr).trim().split('\n')[0]})`,
  )

  const sitemap = readFileSync(join(copy, 'sitemap.xml'), 'utf8')
  check(sitemap.includes(`<loc>${SITE}/</loc>`), 'sitemap lists the home page on the test domain')
  check(sitemap.includes(`${SITE}/events/ict-fest-2025`), 'sitemap lists the event page')
  check(!sitemap.includes('404'), 'sitemap leaves out the 404 page')
  const robots = readFileSync(join(copy, 'robots.txt'), 'utf8')
  check(
    robots.includes(`Sitemap: ${SITE}/sitemap.xml`) && !/Disallow:\s*\/\s*$/m.test(robots),
    'robots.txt opens the site and names the sitemap',
  )
  check(
    !/X-Robots-Tag/.test(readFileSync(join(copy, '_headers'), 'utf8')),
    '_headers has no noindex when indexable',
  )
  const homeHtml = readFileSync(join(copy, 'index.html'), 'utf8')
  check(
    homeHtml.includes(`<link rel="canonical" href="${SITE}/" />`),
    'home has its canonical link',
  )
  check(homeHtml.includes('"@type":"Organization"'), 'home carries Organization structured data')
  check(
    !homeHtml.includes('"sameAs"'),
    'Organization lists no social profiles while the handles are placeholders',
  )
  const eventHtml = readFileSync(join(copy, 'events', 'ict-fest-2025', 'index.html'), 'utf8')
  check(eventHtml.includes('"@type":"BreadcrumbList"'), 'event page carries BreadcrumbList')
  check(
    !eventHtml.includes('"@type":"Event"'),
    'event page has no Event data without a confirmed venue',
  )
  check(
    readFileSync(join(copy, '404.html'), 'utf8').includes('content="noindex, nofollow"'),
    '404 page stays noindex on an indexable build',
  )
} finally {
  rmSync(copy, { recursive: true, force: true })
}

// 2. Builders against synthetic records.
const server = await createServer({
  root,
  // Its own cache folder: sharing the dev server's would mark that cache outdated (a 504 on its next load).
  cacheDir: join(root, 'node_modules', '.vite-node'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const seo = await server.ssrLoadModule('/src/lib/seo/entries.ts')
  const data = {
    events: [
      {
        slug: 'sample-night',
        title: 'Sample Night',
        date: '2030-05-01',
        endDate: '2030-05-02',
        venue: 'Main Hall',
        category: 'social',
        summary: 'A made-up evening for the test.',
      },
    ],
    news: [
      {
        slug: 'sample-post',
        title: 'Sample post',
        date: '2030-04-01',
        category: 'notice',
        excerpt: 'A made-up post, long enough to count as a description.',
        body: 'First paragraph.\n\nSecond paragraph.',
      },
    ],
    cabinets: [{ year: 2099, theme: 'Sample theme', officers: [] }],
    gallery: [{ id: 'g1', photo: 'ict-fest-2025-audience', eventSlug: 'sample-night', year: 2030 }],
  }
  const entries = seo.buildSeoEntries({ siteUrl: SITE }, data)
  const find = (path) => entries.find((entry) => entry.path === path)
  const event = find('/events/sample-night')
  const eventLd = event?.jsonLd.find((block) => block['@type'] === 'Event')
  check(Boolean(eventLd), 'an event with a venue gets Event structured data')
  check(
    eventLd?.location?.name === 'Main Hall' &&
      eventLd?.startDate === '2030-05-01' &&
      eventLd?.endDate === '2030-05-02',
    'Event data carries the venue and both dates from the record',
  )
  check(event?.og.path === '/og/default.jpg', 'an event with no cover uses the default share image')
  check(
    event?.description === 'A made-up evening for the test.',
    'the event summary becomes its description',
  )
  check(
    find('/news/sample-post')?.noscript.paragraphs.length === 3,
    'a news post gives its date line and both paragraphs to the noscript text',
  )
  check(
    find('/leadership/2099')?.description === 'The FETSA cabinet for 2099: Sample theme.',
    'a cabinet year gets a route with no code change',
  )
  check(
    find('/gallery')?.lcpPhoto?.slug === 'ict-fest-2025-audience',
    'the gallery preloads its first frame (newest year first)',
  )
  check(
    find('/events/sample-night')?.lcpPhoto === undefined,
    'an event with no cover has no image preload',
  )
  const crumbs = find('/leadership/2099')?.jsonLd[0]
  check(crumbs?.itemListElement?.length === 3, 'a cabinet year carries a three-step BreadcrumbList')
  check(
    seo.buildSeoEntries({}, data).every((entry) => entry.jsonLd.length === 0),
    'no structured data without a site address',
  )
  check(
    seo.titleForPath('/events/sample-night', data) === 'Sample Night | FETSA',
    'the browser title follows the event',
  )
  check(
    seo.titleForPath('/leadership/2050', data) === 'Leadership | FETSA',
    'an unknown cabinet year keeps the Leadership title',
  )
  check(
    seo.titleForPath('/nowhere', data) === 'Page not found | FETSA',
    'an unknown address titles as not found',
  )
  check(
    seo.titleForPath('/about/', data) === 'About | FETSA',
    'a trailing slash does not change the title',
  )
} finally {
  await server.close()
}

if (failures > 0) {
  console.log(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nSEO checks passed.')
