import { storyBeats } from '@/data/story'
import type { PhotoRecord } from '@/types/photo'
import type { StoryBeat } from '@/types/content'

import { getArchivePhoto } from './archivePhotos'
import { assertUnique } from './validate'

assertUnique(
  'story beat id',
  storyBeats.map((beat) => beat.id),
)

export interface StoryBeatView extends StoryBeat {
  photoRecords: readonly PhotoRecord[]
}

/** Data-access seam for the Our Story timeline, in data order (oldest first). */
export function getStoryBeats(): readonly StoryBeatView[] {
  return storyBeats.map((beat) => ({
    ...beat,
    photoRecords: (beat.photos ?? []).map(getArchivePhoto),
  }))
}
