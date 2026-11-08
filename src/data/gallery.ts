import type { GalleryItem } from '@/types/content'

/**
 * Frames curated from the photo manifest, all consent-cleared ICT Fest 2025. The first eight are
 * the Home strip's (Phase 7 decision 6, `getGalleryItems(8)`); the rest complete the event's 14 for
 * the Gallery page. No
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
  frame('ict-fest-2025-certificates-at-trophy-table'),
  frame('ict-fest-2025-award-handshake'),
  frame('ict-fest-2025-certificate-handover'),
  frame('ict-fest-2025-plaque-handover'),
  frame('ict-fest-2025-audience-closeup'),
  frame('ict-fest-2025-competitors-reading'),
]
