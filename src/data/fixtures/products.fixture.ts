import type { Product } from '@/types/content'

/**
 * DEV ONLY, synthetic: merchandise that does not exist, at prices nobody set. Three products, one
 * of them unavailable and one tied to ICT Fest 2025, so the card, the variants, the order link and
 * the event cross-link can all be seen. Loads only with `?fixture=products` on a dev server.
 */
export const productsFixture: readonly Product[] = [
  {
    id: 'sample-product-one',
    name: 'Sample product one (fixture)',
    priceUGX: 10000,
    images: [],
    variants: ['S', 'M', 'L'],
    eventSlug: 'ict-fest-2025',
    available: true,
  },
  {
    id: 'sample-product-two',
    name: 'Sample product two (fixture)',
    priceUGX: 25000,
    images: [],
    available: true,
  },
  {
    id: 'sample-product-three',
    name: 'Sample product three (fixture)',
    priceUGX: 5000,
    images: [],
    variants: ['One size'],
    available: false,
  },
]
