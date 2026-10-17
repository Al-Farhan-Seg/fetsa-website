import manifest from '@/assets/images/photos/manifest.json'
import type { PhotoRecord } from '@/types/photo'

// The JSON import types `class` as a plain string; check it once so the rest of the code can trust it.
function toRecord(entry: (typeof manifest.photos)[number]): PhotoRecord {
  if (entry.class !== 'keep' && entry.class !== 'archive') {
    throw new Error(`Photo ${entry.slug} has an unknown class: ${entry.class}`)
  }
  return { ...entry, class: entry.class }
}

const photos: readonly PhotoRecord[] = manifest.photos.map(toRecord)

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

/** The built URL of one file of a photo's ladder. */
export function getPhotoUrl(file: string): string {
  const url = urls[`/src/assets/images/photos/${file}`]
  if (!url) throw new Error(`Photo file not found: ${file}`)
  return url
}
