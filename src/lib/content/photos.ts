import archiveFile from '@/assets/images/photos/archive.json'
import runtimeFile from '@/assets/images/photos/runtime.json'
import type { PhotoRecord } from '@/types/photo'

/**
 * `npm run images` writes the full manifest (`manifest.json`, the gate's input, never imported
 * here) and two slim files the browser reads: `runtime.json` for the site's photos and
 * `archive.json` for the Our Story photos. Splitting them keeps the archive out of every other
 * page's first visit. A slim entry carries only the widths and heights; the file is
 * `<slug>-<size>.webp`.
 */
const SIZES = ['sm', 'md', 'lg'] as const

interface SlimEntry {
  slug: string
  class: string
  hero: boolean
  alt: string
  focal: number[]
  width: number
  height: number
  sizes: number[][]
  blur: string
}

function toRecord(entry: SlimEntry): PhotoRecord {
  if (entry.class !== 'keep' && entry.class !== 'archive') {
    throw new Error(`Photo ${entry.slug} has an unknown class: ${entry.class}`)
  }
  const [sm, md, lg] = SIZES.map((name, index) => {
    const [width = 0, height = 0] = entry.sizes[index] ?? []
    return { file: `${entry.slug}-${name}.webp`, width, height }
  })
  if (!sm || !md || !lg) throw new Error(`Photo ${entry.slug} is missing a size`)
  return {
    slug: entry.slug,
    class: entry.class,
    hero: entry.hero,
    alt: entry.alt,
    focal: entry.focal,
    width: entry.width,
    height: entry.height,
    variants: { sm, md, lg },
    blur: entry.blur,
  }
}

const photos: readonly PhotoRecord[] = runtimeFile.photos.map(toRecord)
const archivePhotos: readonly PhotoRecord[] = archiveFile.photos.map(toRecord)

// Hashed URLs for every WebP in the folder, keyed by absolute path.
const urls = import.meta.glob<string>('/src/assets/images/photos/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

/** Data-access seam for photography: read photos through here, never the manifest directly. */
export function getPhotos(): readonly PhotoRecord[] {
  return photos
}

export function getPhoto(slug: string): PhotoRecord {
  const photo = photos.find((entry) => entry.slug === slug)
  if (!photo) throw new Error(`Unknown photo slug: ${slug}`)
  return photo
}

/**
 * The Our Story photos. They live in their own file; only the Story page imports this module's
 * archive reader, so call it from there and nowhere else.
 */
export function getArchivePhoto(slug: string): PhotoRecord {
  const photo = archivePhotos.find((entry) => entry.slug === slug)
  if (!photo) throw new Error(`Unknown archive photo slug: ${slug}`)
  return photo
}

export function getArchivePhotos(): readonly PhotoRecord[] {
  return archivePhotos
}

/** The built URL of one file of a photo's ladder. */
export function getPhotoUrl(file: string): string {
  const url = urls[`/src/assets/images/photos/${file}`]
  if (!url) throw new Error(`Photo file not found: ${file}`)
  return url
}
