import { pillars } from '@/data/pillars'
import type { Pillar } from '@/types/content'

import { assertUnique } from './validate'

assertUnique(
  'pillar id',
  pillars.map((pillar) => pillar.id),
)

/** Data-access seam for pillars. Order is the data's order: the Home sequence and About blocks share it. */
export function getPillars(): readonly Pillar[] {
  return pillars
}
