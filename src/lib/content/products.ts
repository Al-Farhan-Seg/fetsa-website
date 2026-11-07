import { products } from '@/data/products'
import type { Product } from '@/types/content'

import { assertUnique } from './validate'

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
