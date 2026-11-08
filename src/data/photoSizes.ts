/**
 * The `sizes` attribute of the photos that are the first thing a page shows. The page and the
 * prerendered `<link rel="preload">` read the same string: a preload whose sizes differ from the
 * image's would be fetched and then not used.
 */
export const photoSizes = {
  /** The cover photo on an event page. */
  eventCover: '(min-width: 1280px) 80rem, 100vw',
  /** The cover photo on a news article. */
  newsCover: '(min-width: 1280px) 1200px, 100vw',
  /** A frame in the Gallery grid. */
  galleryGrid: '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw',
} as const
