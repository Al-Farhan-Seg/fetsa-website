import { createContext, useContext, useSyncExternalStore } from 'react'

import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/motion-preference'

export type MotionMode = 'full' | 'reduced'

/** Dev only: lets the style guide preview the reduced state without touching the OS setting. */
export const MotionModeOverride = createContext<MotionMode | null>(null)

const serverSnapshot = (): MotionMode => 'full'
const snapshot = (): MotionMode => (prefersReducedMotion() ? 'reduced' : 'full')

/**
 * Every motion wrapper reads this itself, so no page has to remember reduced motion (PRD).
 * It follows the OS setting live; pass the result to `useGSAP` as a dependency to rebuild.
 */
export function useMotionMode(): MotionMode {
  const system = useSyncExternalStore(subscribeReducedMotion, snapshot, serverSnapshot)
  return useContext(MotionModeOverride) ?? system
}
