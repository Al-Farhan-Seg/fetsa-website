// Phase 10 (decision 1): turns the built single-page shell into one HTML file per address, each with
// its own title, description, canonical, Open Graph and Twitter tags, structured data and a short
// <noscript> text, then writes sitemap.xml, robots.txt and the headers file. Nothing is rendered on
// a server: the page body is the same empty shell, so the hero, pinning and route wipe are
// untouched and there is no hydration to mismatch.
//
//   node scripts/prerender.mjs [--dist dist]
//
// Reads from the environment (or .env files, the way Vite does):
//   VITE_SITE_URL    https://your-domain, no trailing slash. Without it there are no canonical,
//                    og:url or absolute image links, no structured data and no sitemap.
//   VITE_INDEXABLE   "true" lets search engines in. Anything else ships noindex (decision 3).
// Runs after `vite build` inside `npm run build`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer, loadEnv } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const args = process.argv.slice(2)
const distArg = args.indexOf('--dist')
const dist = resolve(root, distArg === -1 ? 'dist' : args[distArg + 1])

const env = { ...loadEnv('production', root, 'VITE_'), ...process.env }
const rawSite = (env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '')
const indexable = (env.VITE_INDEXABLE ?? '').trim() === 'true'

if (rawSite && !/^(https:\/\/[^/\s]+|http:\/\/localhost(:\d+)?)$/.test(rawSite)) {
  console.error(`VITE_SITE_URL must look like https://example.org (got "${rawSite}")`)
  process.exit(1)
}
if (indexable && !rawSite) {
  console.error(
    'VITE_INDEXABLE=true needs VITE_SITE_URL: the sitemap and canonical links need a domain.',
  )
  process.exit(1)
}
const siteUrl = rawSite || undefined

const shellPath = join(dist, 'index.html')
if (!existsSync(shellPath)) {
  console.error(`${shellPath} not found: run \`vite build\` first.`)
  process.exit(1)
}
// The shell, kept in memory: the home page is written over it at the end.
// A rerun over an already prerendered folder (the verify scripts do that) starts clean: the tags
// this script adds sit between two comments and are removed first.
let shell = readFileSync(shellPath, 'utf8').replace(/\n *<!-- seo -->[\s\S]*?<!-- \/seo -->/, '')

// The one stylesheet the shell links is about 11KB: inlined, it stops blocking the first paint on
// a request of its own (the CSP allows inline styles). A rerun finds it already inlined.
const sheet = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/.exec(shell)
if (sheet) {
  const css = readFileSync(join(dist, sheet[1]), 'utf8')
  if (css.length > 80_000) {
    console.error(`${sheet[1]} is ${css.length} bytes: too big to inline, split it instead.`)
    process.exit(1)
  }
  shell = shell.replace(sheet[0], () => `<style>${css}</style>`)
}
if (
  !shell.includes('<title>') ||
  !shell.includes('</head>') ||
  !/<noscript>[\s\S]*?<\/noscript>/.test(shell)
) {
  console.error('The built index.html no longer has a <title>, </head> and <noscript> to fill.')
  process.exit(1)
}

const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/** JSON for a <script> block: "<" is escaped so no text can close the tag. */
const jsonForScript = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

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
let routes
try {
  seo = await server.ssrLoadModule('/src/lib/seo/entries.ts')
  routes = (await server.ssrLoadModule('/src/data/routes.ts')).routes
} finally {
  await server.close()
}
const entries = seo.buildSeoEntries({ siteUrl })
const { OG_WIDTH, OG_HEIGHT } = seo

const absolute = (path) => (siteUrl ? `${siteUrl}${path}` : path)

// Each page's own chunks (and the chunks those import), read from the Vite manifest, are preloaded
// from its HTML, so the browser fetches them beside the entry instead of one round trip after it.
const manifestPath = join(dist, '.vite', 'manifest.json')
const manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, 'utf8'))
  : undefined
const pageFile = (id) =>
  `src/pages/${
    id === 'leadership-year'
      ? 'Leadership'
      : id
          .split('-')
          .map((part) => part[0].toUpperCase() + part.slice(1))
          .join('')
  }.tsx`
const inShell = new Set(
  [...shell.matchAll(/(?:href|src)="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1]),
)
function preloadsFor(routeId) {
  if (!manifest) return []
  const key = pageFile(routeId)
  if (!manifest[key]) {
    console.error(
      `No chunk for ${key} in the manifest: a page was renamed or the route id does not match it.`,
    )
    process.exit(1)
  }
  const seen = new Set()
  const walk = (name) => {
    const chunk = manifest[name]
    if (!chunk || seen.has(name)) return
    seen.add(name)
    for (const next of chunk.imports ?? []) walk(next)
  }
  walk(key)
  return [...seen].map((name) => `/${manifest[name].file}`).filter((file) => !inShell.has(file))
}

// The photo that is a page's biggest first-screen image is preloaded with the page's own srcset and
// sizes, so it is fetched beside the scripts. Hashed file names come from the manifest.
const photoRecords = JSON.parse(
  readFileSync(join(root, 'src/assets/images/photos/runtime.json'), 'utf8'),
).photos
function photoPreload(photo) {
  if (!manifest) return undefined
  const record = photoRecords.find((entry) => entry.slug === photo.slug)
  if (!record) {
    console.error(`Preload photo ${photo.slug} is not in runtime.json.`)
    process.exit(1)
  }
  const srcset = ['sm', 'md', 'lg']
    .map((name, index) => {
      const file = manifest[`src/assets/images/photos/${photo.slug}-${name}.webp`]?.file
      if (!file) {
        console.error(`No manifest entry for ${photo.slug}-${name}.webp.`)
        process.exit(1)
      }
      return `/${file} ${record.sizes[index][0]}w`
    })
    .join(', ')
  return `<link rel="preload" as="image" imagesrcset="${esc(srcset)}" imagesizes="${esc(photo.sizes)}" fetchpriority="high" />`
}

const links = routes
  .filter((route) => !route.path.includes(':') && route.path !== '*')
  .map((route) => `<li><a href="${esc(route.path)}">${esc(route.title)}</a></li>`)
  .join('')

const noscriptFor = (entry) =>
  `<noscript><main style="font-family: sans-serif; max-width: 40rem; margin: 0 auto; padding: 2rem 1.25rem"><h1>${esc(entry.noscript.heading)}</h1>${entry.noscript.paragraphs
    .map((text) => `<p>${esc(text)}</p>`)
    .join(
      '',
    )}<p>This site needs JavaScript to show its pages. Enable it, or try again from a browser that has it.</p><nav aria-label="Pages"><ul>${links}</ul></nav></main></noscript>`

function headTags(entry) {
  const noindex = !indexable || !entry.indexable
  const image = absolute(entry.og.path)
  const tags = [
    `<meta name="description" content="${esc(entry.description)}" />`,
    noindex
      ? '<meta name="robots" content="noindex, nofollow" />'
      : '<meta name="robots" content="index, follow" />',
  ]
  const canonicalPath = entry.path === '/404.html' ? undefined : entry.path
  if (siteUrl && canonicalPath)
    tags.push(`<link rel="canonical" href="${esc(absolute(canonicalPath))}" />`)
  tags.push(
    '<meta property="og:site_name" content="FETSA" />',
    '<meta property="og:locale" content="en_GB" />',
    `<meta property="og:type" content="${entry.kind === 'article' ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${esc(entry.title)}" />`,
    `<meta property="og:description" content="${esc(entry.description)}" />`,
  )
  if (siteUrl && canonicalPath)
    tags.push(`<meta property="og:url" content="${esc(absolute(canonicalPath))}" />`)
  tags.push(
    `<meta property="og:image" content="${esc(image)}" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    `<meta property="og:image:width" content="${OG_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${esc(entry.og.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(entry.title)}" />`,
    `<meta name="twitter:description" content="${esc(entry.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<meta name="twitter:image:alt" content="${esc(entry.og.alt)}" />`,
  )
  const photoTag = entry.lcpPhoto ? photoPreload(entry.lcpPhoto) : undefined
  if (photoTag) tags.push(photoTag)
  for (const file of preloadsFor(entry.routeId)) {
    tags.push(`<link rel="modulepreload" crossorigin href="${file}" />`)
  }
  for (const block of entry.jsonLd) {
    tags.push(`<script type="application/ld+json">${jsonForScript(block)}</script>`)
  }
  return tags.map((tag) => `    ${tag}`).join('\n')
}

function render(entry) {
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(entry.title)}</title>`)
    .replace(
      '</head>',
      () => `\n    <!-- seo -->\n${headTags(entry)}\n    <!-- /seo -->\n  </head>`,
    )
    .replace(/<noscript>[\s\S]*?<\/noscript>/, () => noscriptFor(entry))
}

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

for (const entry of entries) {
  const file =
    entry.path === '/404.html'
      ? join(dist, '404.html')
      : entry.path === '/'
        ? join(dist, 'index.html')
        : join(dist, entry.path.slice(1), 'index.html')
  write(file, render(entry))
}

// robots.txt and sitemap.xml (decision 3: closed until the flag is flipped).
if (indexable) {
  const pages = entries.filter((entry) => entry.indexable)
  const urls = pages
    .map(
      (entry) =>
        `  <url><loc>${esc(absolute(entry.path))}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}</url>`,
    )
    .join('\n')
  write(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
  write(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
} else {
  write(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
}

// _headers: public/_headers is the template; the marker line becomes the indexing header.
const headersTemplate = join(root, 'public', '_headers')
if (existsSync(headersTemplate)) {
  const robotsLine = indexable ? '' : '  X-Robots-Tag: noindex, nofollow'
  write(
    join(dist, '_headers'),
    readFileSync(headersTemplate, 'utf8').replace(
      /^[ \t]*# @robots\r?\n/m,
      robotsLine ? `${robotsLine}\n` : '',
    ),
  )
}

// Share images are made by `npm run og` and committed under public/og; Vite already copied them.
const mode = indexable ? 'indexable' : 'noindex'
console.log(
  `prerender: ${entries.length} page(s), ${mode}, ${siteUrl ? `site ${siteUrl}` : 'no site URL (no canonical, structured data or sitemap)'}`,
)
