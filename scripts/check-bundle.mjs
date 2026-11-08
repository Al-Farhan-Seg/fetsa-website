// JS budget gate (PRD: Performance, Accessibility & SEO Targets). Needs dist/ (run after build).
//
//   npm run check:bundle
//
// "Initial JS" is what a first visit to a route has to download before it can render: the entry
// chunk, the chunks it statically imports, and the route's own chunk with the chunks that one
// statically imports. Chunks reached only by a dynamic import() are deferred and counted
// separately. Sizes are gzip level 9, the same measure Vite prints.
//
//   Chunks that only a route loads after it renders (deferred) count toward that route's
//   `all reachable` figure, not as a first visit.
//
//   fails if  the entry alone is over 180KB
//             any route's first visit is over 180KB (the PRD target)
//             all JS a route can ever load is over 250KB (the PRD hard ceiling)
//             the dev-only style guide or the leak probe is present in the production bundle
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const dist = fileURLToPath(new URL('../dist/assets', import.meta.url))
const TARGET = 180_000
const CEILING = 250_000

const files = readdirSync(dist).filter((name) => name.endsWith('.js'))
if (files.length === 0) {
  console.error('check:bundle: no JS in dist/assets. Run `npm run build` first.')
  process.exit(1)
}

const source = Object.fromEntries(
  files.map((name) => [name, readFileSync(join(dist, name), 'utf8')]),
)
const size = Object.fromEntries(
  files.map((name) => [name, gzipSync(source[name], { level: 9 }).length]),
)

const find = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1])
const staticImports = (name) =>
  find(source[name], /(?:from|import)\s*["'`]\.\/([^"'`]+\.js)["'`]/g).filter((n) => n in source)
const dynamicImports = (name) =>
  find(source[name], /import\(\s*["'`]\.\/([^"'`]+\.js)["'`]\s*\)/g).filter((n) => n in source)

const closure = (start, next) => {
  const seen = new Set()
  const stack = [...start]
  while (stack.length > 0) {
    const name = stack.pop()
    if (seen.has(name)) continue
    seen.add(name)
    stack.push(...next(name))
  }
  return seen
}

// The prerender step adds Home's own route preloads between <!-- seo --> markers; those belong to
// the Home page, not to the entry every route shares, so they are left out of the entry's count.
const html = readFileSync(
  fileURLToPath(new URL('../dist/index.html', import.meta.url)),
  'utf8',
).replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, '')
const entryName = find(html, /src="\/assets\/([^"]+\.js)"/g)[0]
const preloaded = find(html, /rel="modulepreload"[^>]*href="\/assets\/([^"]+\.js)"/g)
if (!entryName || !(entryName in source)) {
  console.error('check:bundle: cannot find the entry chunk named in dist/index.html')
  process.exit(1)
}

const entry = closure([entryName, ...preloaded], staticImports)
const total = (names) => [...names].reduce((sum, name) => sum + size[name], 0)
const kb = (bytes) => `${(bytes / 1000).toFixed(1)}KB`
const label = (name) => name.replace(/-[\w-]{8}\.js$/, '')

// A route is a chunk the entry (or its static chunks) loads on navigation. A chunk that only a
// route loads, after it has rendered (Home's below-the-fold sections), is deferred: it is not a
// first visit, so it is held to the reachable ceiling through its route's `all reachable` figure.
const routes = [...new Set([...entry].flatMap((name) => dynamicImports(name)))].filter(
  (name) => !entry.has(name),
)
const rows = []
for (const name of routes) {
  const first = new Set([...entry, ...closure([name], staticImports)])
  const everything = closure([name, ...entry], (n) => [...staticImports(n), ...dynamicImports(n)])
  rows.push({ route: label(name), first: total(first), everything: total(everything) })
}
rows.sort((a, b) => b.first - a.first)

const errors = []
console.log(`entry: ${label(entryName)}, ${kb(total(entry))} gzip (${entry.size} chunk(s))`)
console.log('first visit by route (entry + the route and what it statically imports):')
for (const row of rows) {
  const flag = row.first > TARGET ? '  OVER' : ''
  console.log(
    `  ${row.route.padEnd(18)} ${kb(row.first).padStart(9)}   all reachable ${kb(row.everything).padStart(9)}${flag}`,
  )
  if (row.first > TARGET)
    errors.push(`${row.route}: first visit ${kb(row.first)} is over ${kb(TARGET)}`)
  if (row.everything > CEILING)
    errors.push(`${row.route}: reachable JS ${kb(row.everything)} is over ${kb(CEILING)}`)
}
if (total(entry) > TARGET) errors.push(`entry ${kb(total(entry))} is over ${kb(TARGET)}`)

// Dev-only code must not ship.
const forbidden = [
  ['Sample content for judging the system', 'the dev-only style guide'],
  ['installProbe', 'the dev-only leak probe'],
  ['__motion', 'the dev-only leak probe'],
  ['fpsMeter', 'the dev-only FPS meter'],
  ['long-animation-frame', 'the dev-only FPS meter'],
]
for (const [needle, what] of forbidden) {
  const hit = files.find((name) => source[name].includes(needle))
  if (hit) errors.push(`${what} is in the production bundle (${hit})`)
}

if (errors.length > 0) {
  console.error('\ncheck:bundle failed:')
  for (const error of errors) console.error(`  ${error}`)
  process.exit(1)
}
console.log(`\ncheck:bundle ok: within ${kb(TARGET)} first visit and ${kb(CEILING)} reachable.`)
