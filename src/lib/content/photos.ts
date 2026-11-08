import runtimeFile from '@/assets/images/photos/runtime.json'
import type { PhotoRecord } from '@/types/photo'

import { toRecord } from './photoRecord'

/**
 * `npm run images` writes the full manifest (`manifest.json`, the gate's input, never imported
 * here) and two slim files the browser reads: `runtime.json` for the site's photos (this module)
 * and `archive.json` for the Our Story photos (`archivePhotos.ts`, imported by Story alone, so no
 * other page downloads them).
 */
const photos: readonly PhotoRecord[] = runtimeFile.photos.map(toRecord)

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
