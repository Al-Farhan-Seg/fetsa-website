import type { GalleryItem } from '@/types/content'

/**
 * Frames curated from the photo manifest, all consent-cleared ICT Fest 2025. Seeded with eight for
 * the Home strip (Phase 7 decision 6); the Gallery page (Phase 8) reorders and extends it. No
 * captions: nothing is claimed beyond what the photo's alt text describes.
 */
const frame = (photo: string): GalleryItem => ({
  id: photo,
  photo,
  eventSlug: 'ict-fest-2025',
  year: 2025,
})

export const gallery: readonly GalleryItem[] = [
  frame('ict-fest-2025-panel-with-trophies'),
  frame('ict-fest-2025-team-around-laptop'),
  frame('ict-fest-2025-audience'),
  frame('ict-fest-2025-medal-ceremony'),
  frame('ict-fest-2025-hardware-huddle'),
  frame('ict-fest-2025-audience-laughing'),
  frame('ict-fest-2025-competitors-waiting'),
  frame('ict-fest-2025-team-writing'),
]
