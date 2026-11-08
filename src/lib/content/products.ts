import { productsFixture } from '@/data/fixtures/products.fixture'
import { products as realProducts } from '@/data/products'
import type { Product } from '@/types/content'

import { fixtureOn } from './fixture'
import { assertUnique } from './validate'

// Dev only: `?fixture=products` swaps in synthetic products (see fixture.ts). Literal false in production.
const products: readonly Product[] =
  import.meta.env.DEV && fixtureOn('products') ? productsFixture : realProducts

assertUnique(
  'product id',
  products.map((product) => product.id),
)

/** Data-access seam for merchandise. */
export function getProducts(): readonly Product[] {
  return products
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id)
}

/** Drives the conditional Home merch teaser: no products, no teaser. */
export function hasMerchandise(): boolean {
  return products.length > 0
}
