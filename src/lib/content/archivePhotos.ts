import archiveFile from '@/assets/images/photos/archive.json'
import type { PhotoRecord } from '@/types/photo'

import { toRecord } from './photoRecord'

/** The Our Story photos. Import this from the Story page only: it keeps them out of every other page's first visit. */
const archivePhotos: readonly PhotoRecord[] = archiveFile.photos.map(toRecord)

export function getArchivePhoto(slug: string): PhotoRecord {
  const photo = archivePhotos.find((entry) => entry.slug === slug)
  if (!photo) throw new Error(`Unknown archive photo slug: ${slug}`)
  return photo
}

export function getArchivePhotos(): readonly PhotoRecord[] {
  return archivePhotos
}
