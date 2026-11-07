import { clubs } from '@/data/clubs'
import type { Club } from '@/types/content'

import { assertUnique } from './validate'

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
