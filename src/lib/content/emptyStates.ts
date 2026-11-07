import { emptyStates, type EmptyStateKey } from '@/data/emptyStates'
import type { EmptyStateCopy } from '@/types/content'

/** Copy for the `EmptyState` component, by list. */
export function getEmptyState(key: EmptyStateKey): EmptyStateCopy {
  return emptyStates[key]
}
