import { resources } from '@/data/resources'
import type { ResourceItem } from '@/types/content'

import { assertUnique } from './validate'

assertUnique(
  'resource id',
  resources.map((item) => item.id),
)

/** Data-access seam for downloads, most recently updated first. */
export function getResources(): readonly ResourceItem[] {
  return [...resources].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** Categories in use, for the filter. */
export function getResourceCategories(): readonly string[] {
  return [...new Set(resources.map((item) => item.category))].sort()
}
