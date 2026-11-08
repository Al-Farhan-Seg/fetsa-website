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
const shell = readFileSync(shellPath, 'utf8').replace(/\n *<!-- seo -->[\s\S]*?<!-- \/seo -->/, '')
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
