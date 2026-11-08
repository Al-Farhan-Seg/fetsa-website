import { gallery } from '@/data/gallery'
import { formatDateRange } from '@/lib/utils/date'
import type { GalleryItem } from '@/types/content'

import { getEvent } from './events'
import { getPhoto } from './photos'
import { assertUnique } from './validate'

assertUnique(
  'gallery id',
  gallery.map((item) => item.id),
)
for (const item of gallery) getPhoto(item.photo)

/** Data-access seam for gallery frames, newest year first. */
export function getGalleryItems(limit?: number): readonly GalleryItem[] {
  // Array.prototype.sort is stable, so frames keep their data order inside a year.
  const sorted = [...gallery].sort((a, b) => b.year - a.year)
  return limit === undefined ? sorted : sorted.slice(0, limit)
}

/** Years that have frames, newest first, for grouping. */
export function getGalleryYears(): readonly number[] {
  return [...new Set(gallery.map((item) => item.year))].sort((a, b) => b - a)
}

export interface GalleryGroupData {
  id: string
  title: string
  meta?: string
  items: readonly GalleryItem[]
  /** The lightbox label for every frame in the group. */
  label: string
}

/**
 * Frames grouped by event (when the frame names a listed event) or else by year, newest year
 * first and in data order inside a group. The group's title is the event's title; its meta line is
 * the event's date. Nothing is invented: a frame with no event is grouped under its year only.
 */
export function getGalleryGroups(): readonly GalleryGroupData[] {
  const groups = new Map<string, GalleryGroupData>()
  for (const item of getGalleryItems()) {
    const event = item.eventSlug ? getEvent(item.eventSlug) : undefined
    const id = event ? event.slug : `year-${String(item.year)}`
    const existing = groups.get(id)
    if (existing) {
      groups.set(id, { ...existing, items: [...existing.items, item] })
    } else {
      groups.set(id, {
        id,
        title: event ? event.title : `Photos from ${String(item.year)}`,
        ...(event ? { meta: formatDateRange(event.date, event.endDate) } : {}),
        label: event
          ? `${event.title} · ${formatDateRange(event.date, event.endDate)}`
          : String(item.year),
        items: [item],
      })
    }
  }
  return [...groups.values()]
}
