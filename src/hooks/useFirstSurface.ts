import { useSyncExternalStore } from 'react'

import { surfaces, type Surface } from '@/types/surface'

const isSurface = (value: string | undefined): value is Surface =>
  surfaces.some((surface) => surface === value)

const readFirstSurface = (): Surface | null => {
  const value = document.querySelector<HTMLElement>('#main [data-surface]')?.dataset.surface
  return isSurface(value) ? value : null
}

// Pages are lazy and swap under the route wipe, so the page is watched for changes (at most once
// per frame) instead of every page being asked to report its first surface.
function subscribe(onChange: () => void): () => void {
  let frame = 0
  const observer = new MutationObserver(() => {
    if (frame !== 0) return
    frame = requestAnimationFrame(() => {
      frame = 0
      onChange()
    })
  })
  observer.observe(document.body, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}

/** The surface of the first section on the page (`data-surface`): what a transparent header sits over. */
export function useFirstSurface(): Surface | null {
  return useSyncExternalStore(subscribe, readFirstSurface, () => null)
}
