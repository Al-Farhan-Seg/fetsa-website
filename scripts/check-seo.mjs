// SEO and sharing gate (PRD: SEO & sharing; Phase 10). Needs dist/ after `prerender` (it runs inside
// `npm run build`). Fails when any address lacks its own title, description, Open Graph and
// Twitter tags or noscript heading, when a share image is missing, stale or over the cap, or when
// robots.txt, sitemap.xml and the headers disagree with the indexing setting.
//
//   node scripts/check-seo.mjs [--dist dist]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer, loadEnv } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const distArg = args.indexOf('--dist')
const dist = resolve(root, distArg === -1 ? 'dist' : args[distArg + 1])

const env = { ...loadEnv('production', root, 'VITE_'), ...process.env }
const siteUrl = (env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '') || undefined
const indexable = (env.VITE_INDEXABLE ?? '').trim() === 'true'
const CAP = 250_000

const problems = []
const fail = (message) => problems.push(message)

const server = await createServer({
  root,
  // Its own cache folder: sharing the dev server's would mark that cache outdated (a 504 on its next load).
  cacheDir: join(root, 'node_modules', '.vite-node'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
})
let seo
try {
  seo = await server.ssrLoadModule('/src/lib/seo/entries.ts')
} finally {
  await server.close()
}
const entries = seo.buildSeoEntries({ siteUrl })

const unescape = (text) =>
  text
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')

const meta = (html, attr, key) => {
  const match = new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`).exec(html)
  return match ? unescape(match[1]) : undefined
}

// JPEG size from the first start-of-frame marker.
function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return undefined
  let offset = 2
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) return undefined
    const marker = buffer[offset + 1]
    const length = buffer.readUInt16BE(offset + 2)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) }
    }
    offset += 2 + length
  }
  return undefined
}

const titles = new Map()
const wantedImages = new Set()

for (const entry of entries) {
  const file =
    entry.path === '/404.html'
      ? join(dist, '404.html')
      : join(dist, entry.path === '/' ? '' : entry.path.slice(1), 'index.html')
  const label = entry.path
  if (!existsSync(file)) {
    fail(`${label}: no HTML file at ${file.replace(dist, 'dist')}`)
    continue
  }
  const html = readFileSync(file, 'utf8')
  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1]
  if (!title || unescape(title) !== entry.title) fail(`${label}: <title> is not "${entry.title}"`)
  if (titles.has(entry.title)) fail(`${label}: title repeats ${titles.get(entry.title)}`)
  titles.set(entry.title, label)

  const description = meta(html, 'name', 'description')
  if (!description) fail(`${label}: no meta description`)
  else if (description.length < 30 || description.length > 160)
    fail(`${label}: description is ${description.length} characters (want 30 to 160)`)

  for (const key of ['og:title', 'og:description', 'og:image', 'og:type', 'og:image:alt'])
    if (!meta(html, 'property', key)) fail(`${label}: missing ${key}`)
  for (const key of ['twitter:card', 'twitter:title', 'twitter:image'])
    if (!meta(html, 'name', key)) fail(`${label}: missing ${key}`)

  const robots = meta(html, 'name', 'robots')
  const closed = !indexable || !entry.indexable
  if (closed && robots !== 'noindex, nofollow') fail(`${label}: should be noindex, got "${robots}"`)
  if (!closed && robots !== 'index, follow') fail(`${label}: should be indexable, got "${robots}"`)

  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1]
  if (entry.path === '/404.html') {
    if (canonical) fail(`${label}: the 404 page must not have a canonical`)
  } else if (siteUrl) {
    const expected = `${siteUrl}${entry.path}`
    if (canonical !== expected) fail(`${label}: canonical is "${canonical}", want "${expected}"`)
    if (meta(html, 'property', 'og:url') !== expected) fail(`${label}: og:url is wrong`)
    if (!meta(html, 'property', 'og:image')?.startsWith(`${siteUrl}/og/`))
      fail(`${label}: og:image is not an absolute URL on the site`)
  } else if (canonical) {
    fail(`${label}: canonical present without a site URL`)
  }

  if (!new RegExp(`<noscript>[\\s\\S]*<h1>[^<]+</h1>`).test(html))
    fail(`${label}: noscript has no <h1>`)
  if (!html.includes('<div id="root"></div>')) fail(`${label}: the app shell root is missing`)

  if (entry.lcpPhoto) {
    const tag = /<link rel="preload" as="image"[^>]*>/.exec(html)?.[0]
    if (!tag) fail(`${label}: no image preload for ${entry.lcpPhoto.slug}`)
    else if (!tag.includes(`imagesizes="${entry.lcpPhoto.sizes}"`))
      fail(`${label}: the image preload's sizes differ from the page's`)
  } else if (/<link rel="preload" as="image"/.test(html)) {
    fail(`${label}: image preload on a page that has no first-screen photo`)
  }

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (blocks.length !== entry.jsonLd.length)
    fail(`${label}: ${blocks.length} JSON-LD block(s), expected ${entry.jsonLd.length}`)
  for (const [, body] of blocks) {
    try {
      JSON.parse(body)
    } catch {
      fail(`${label}: JSON-LD does not parse`)
    }
  }

  wantedImages.add(entry.og.path)
}

// Share images: present, JPEG, 1200x630, under the cap, and nothing left over.
for (const path of wantedImages) {
  const file = join(dist, path.slice(1))
  if (!existsSync(file)) {
    fail(`${path}: share image missing: run \`npm run og\` and commit public/og`)
    continue
  }
  const size = statSync(file).size
  if (size > CAP) fail(`${path}: ${(size / 1000).toFixed(0)}KB is over the 250KB cap`)
  const dims = jpegSize(readFileSync(file))
  if (!dims) fail(`${path}: not a readable JPEG`)
  else if (dims.width !== seo.OG_WIDTH || dims.height !== seo.OG_HEIGHT)
    fail(`${path}: ${dims.width}x${dims.height}, want ${seo.OG_WIDTH}x${seo.OG_HEIGHT}`)
}
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((item) =>
        item.isDirectory() ? walk(join(dir, item.name)) : [join(dir, item.name)],
      )
    : []
for (const file of walk(join(root, 'public', 'og'))) {
  const path = `/${file.replace(join(root, 'public'), '').replaceAll('\\', '/').replace(/^\//, '')}`
  if (!wantedImages.has(path)) fail(`${path}: nothing uses this share image: run \`npm run og\``)
}

// robots.txt, sitemap.xml and the headers file follow the indexing setting.
const robotsFile = join(dist, 'robots.txt')
const robotsText = existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8') : ''
if (!robotsText) fail('robots.txt is missing')
else if (indexable) {
  if (/^Disallow:\s*\/\s*$/m.test(robotsText))
    fail('robots.txt blocks everything on an indexable build')
  if (!robotsText.includes(`Sitemap: ${siteUrl}/sitemap.xml`))
    fail('robots.txt has no Sitemap line')
} else if (!/^Disallow:\s*\/\s*$/m.test(robotsText))
  fail('robots.txt should disallow everything while noindex')

const sitemapFile = join(dist, 'sitemap.xml')
if (indexable) {
  const sitemap = existsSync(sitemapFile) ? readFileSync(sitemapFile, 'utf8') : ''
  if (!sitemap) fail('sitemap.xml is missing on an indexable build')
  for (const entry of entries.filter((item) => item.indexable))
    if (!sitemap.includes(`<loc>${siteUrl}${entry.path}</loc>`))
      fail(`sitemap.xml lacks ${entry.path}`)
  if (sitemap.includes('404.html')) fail('sitemap.xml lists the 404 page')
} else if (existsSync(sitemapFile)) {
  fail('sitemap.xml exists while the site is noindex')
}

const headersFile = join(dist, '_headers')
if (!existsSync(headersFile)) fail('dist/_headers is missing')
else {
  const text = readFileSync(headersFile, 'utf8')
  if (text.includes('# @robots')) fail('_headers still has the unreplaced "# @robots" marker')
  if (indexable === /X-Robots-Tag/.test(text))
    fail(`_headers X-Robots-Tag does not match the indexing setting`)
  if (!text.includes('Content-Security-Policy')) fail('_headers has no Content-Security-Policy')
}

if (problems.length > 0) {
  console.error(`check:seo found ${problems.length} problem(s):`)
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}
console.log(
  `check:seo ok: ${entries.length} page(s), ${wantedImages.size} share image(s), ${indexable ? 'indexable' : 'noindex'}, ${siteUrl ?? 'no site URL'}`,
)
