import { resourcesFixture } from '@/data/fixtures/resources.fixture'
import { resources as realResources } from '@/data/resources'
import type { ResourceItem } from '@/types/content'

import { fixtureOn } from './fixture'
import { assertUnique } from './validate'

// Dev only: `?fixture=resources` (see fixture.ts). Literal false in production.
const resources: readonly ResourceItem[] =
  import.meta.env.DEV && fixtureOn('resources') ? resourcesFixture : realResources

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
