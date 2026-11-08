import { clubs as realClubs } from '@/data/clubs'
import { clubsFixture } from '@/data/fixtures/clubs.fixture'
import type { Club } from '@/types/content'

import { fixtureOn } from './fixture'
import { assertUnique } from './validate'

// Dev only: `?fixture=clubs` (see fixture.ts). Literal false in production.
const clubs: readonly Club[] = import.meta.env.DEV && fixtureOn('clubs') ? clubsFixture : realClubs

assertUnique(
  'club id',
  clubs.map((club) => club.id),
)

/** Data-access seam for clubs and committees. */
export function getClubs(): readonly Club[] {
  return clubs
}

/** Categories in use, for the filter. */
export function getClubCategories(): readonly string[] {
  return [...new Set(clubs.map((club) => club.category))].sort()
}
