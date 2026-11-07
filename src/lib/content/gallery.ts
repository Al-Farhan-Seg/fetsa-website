import { gallery } from '@/data/gallery'
import type { GalleryItem } from '@/types/content'

import { getPhoto } from './photos'
import { assertUnique } from './validate'

assertUnique(
  'gallery id',
  gallery.map((item) => item.id),
)
for (const item of gallery) getPhoto(item.photo)

/** Data-access seam for gallery frames, newest year first. */
export function getGalleryItems(): readonly GalleryItem[] {
  return [...gallery].sort((a, b) => b.year - a.year)
}

/** Years that have frames, newest first, for grouping. */
export function getGalleryYears(): readonly number[] {
  return [...new Set(gallery.map((item) => item.year))].sort((a, b) => b - a)
}
