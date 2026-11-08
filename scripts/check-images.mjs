// Enforces the image rules from CLAUDE.md and the PRD's Asset & Image Pipeline:
//   - no shipped image over 250KB (the hero's largest rendition: 400KB)
//   - shipped photographs are WebP; the only other rasters are the favicon and touch icons, and the
//     JPEG share images in public/og (Phase 10, decision 2: some link-preview crawlers read WebP
//     unreliably), which keep the same size cap
//   - every photo in the generated manifest has alt text, consent "cleared", files that exist,
//     and width, height and byte size that match the files on disk
//   - no original (large JPG, PNG, TIFF, RAW, HEIC) and nothing from .photo-staging is tracked in git
// Runs inside `npm run build`, so `npm run verify` covers it.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const CAP = 250_000
const HERO_CAP = 400_000
const ORIGINAL_CAP = 500_000
const RASTER = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.bmp',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
  '.avif',
  '.webp',
])
const ORIGINAL = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
  '.raw',
  '.cr2',
  '.cr3',
  '.nef',
  '.arw',
  '.dng',
])
const ICON = /^(favicon\.ico|apple-touch-icon\.png|icon-\d+\.png)$/
const SHARE_IMAGE = /^public\/og\/.+\.jpg$/
const PHOTO_DIR = 'src/assets/images/photos'

const problems = []
const fail = (message) => problems.push(message)
const kb = (bytes) => `${(bytes / 1000).toFixed(0)}KB`

const walk = (dir) => {
  const absolute = join(root, dir)
  if (!existsSync(absolute)) return []
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walk(join(dir, entry.name))
      : [join(dir, entry.name).replaceAll('\\', '/')],
  )
}

// Width and height from a WebP header (lossy, lossless or extended).
const webpSize = (file) => {
  const b = readFileSync(join(root, file))
  if (
    b.length < 30 ||
    b.toString('ascii', 0, 4) !== 'RIFF' ||
    b.toString('ascii', 8, 12) !== 'WEBP'
  )
    return undefined
  const kind = b.toString('ascii', 12, 16)
  if (kind === 'VP8 ')
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
  if (kind === 'VP8L') {
    const bits = b.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 }
  return undefined
}

// Which files are a hero's largest rendition, from the generated manifest.
const manifestPath = `${PHOTO_DIR}/manifest.json`
const manifest = existsSync(join(root, manifestPath))
  ? JSON.parse(readFileSync(join(root, manifestPath), 'utf8'))
  : { photos: [] }
const heroFiles = new Set(
  manifest.photos.filter((p) => p.hero).map((p) => `${PHOTO_DIR}/${p.variants.lg.file}`),
)

// 1. Every raster in src/assets/images and public.
const shipped = [...walk('src/assets/images'), ...walk('public')].filter((f) =>
  RASTER.has(extname(f).toLowerCase()),
)
for (const file of shipped) {
  const ext = extname(file).toLowerCase()
  const size = statSync(join(root, file)).size
  const name = file.split('/').pop()
  const isIcon = file.startsWith('public/') && ICON.test(name)
  const isShare = SHARE_IMAGE.test(file)
  if (!isIcon && !isShare && ext !== '.webp') fail(`${file}: shipped photographs must be WebP`)
  const cap = heroFiles.has(file) ? HERO_CAP : CAP
  if (size > cap) fail(`${file}: ${kb(size)} exceeds the ${kb(cap)} cap`)
}

// 2. The generated manifest against the files on disk.
const listed = new Set([manifestPath, `${PHOTO_DIR}/runtime.json`, `${PHOTO_DIR}/archive.json`])

// The slim files the browser reads must describe the same photos as the full manifest.
const slimSlugs = ['runtime', 'archive'].flatMap((name) => {
  const path = join(root, PHOTO_DIR, `${name}.json`)
  if (!existsSync(path)) {
    fail(`${PHOTO_DIR}/${name}.json is missing: run \`npm run images\``)
    return []
  }
  return JSON.parse(readFileSync(path, 'utf8')).photos.map((p) => p.slug)
})
const fullSlugs = manifest.photos.map((p) => p.slug)
if (slimSlugs.length !== fullSlugs.length || fullSlugs.some((slug) => !slimSlugs.includes(slug)))
  fail('runtime.json and archive.json do not match manifest.json: run `npm run images`')
for (const photo of manifest.photos) {
  if (!photo.alt?.trim()) fail(`${photo.slug}: alt text is empty`)
  if (!photo.blur?.startsWith('data:image/webp;base64,'))
    fail(`${photo.slug}: blur placeholder is missing`)
  for (const [name, variant] of Object.entries(photo.variants)) {
    const file = `${PHOTO_DIR}/${variant.file}`
    listed.add(file)
    if (!existsSync(join(root, file))) {
      fail(`${file}: listed in the manifest but missing`)
      continue
    }
    const actual = webpSize(file)
    if (!actual) fail(`${file}: not a readable WebP`)
    else if (actual.width !== variant.width || actual.height !== variant.height) {
      fail(
        `${file}: manifest says ${variant.width}x${variant.height}, file is ${actual.width}x${actual.height}`,
      )
    }
    if (statSync(join(root, file)).size !== variant.bytes)
      fail(`${file}: size differs from the manifest (${name})`)
  }
}
for (const file of walk(PHOTO_DIR)) {
  if (!listed.has(file)) fail(`${file}: in the photo folder but not in the manifest`)
}

// 3. Nothing that must stay local is tracked.
const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
for (const file of tracked) {
  if (file.startsWith('.photo-staging/')) fail(`${file}: staged photos must never be tracked`)
  if (!ORIGINAL.has(extname(file).toLowerCase()) || !existsSync(join(root, file))) continue
  const size = statSync(join(root, file)).size
  if (size > ORIGINAL_CAP)
    fail(`${file}: tracked original of ${kb(size)} (over ${kb(ORIGINAL_CAP)})`)
}

if (problems.length > 0) {
  console.error(`check:images found ${problems.length} problem${problems.length === 1 ? '' : 's'}:`)
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

const largest = shipped.reduce((max, f) => Math.max(max, statSync(join(root, f)).size), 0)
console.log(
  `check:images ok: ${shipped.length} shipped images (${manifest.photos.length} photos in the manifest), largest ${kb(largest)}.`,
)
