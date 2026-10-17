import { useEffect, type ReactNode } from 'react'

import { startScroll } from '@/lib/scroll'

/** Starts Lenis for the life of the app. Mount it once, above the router content. */
export function ScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => startScroll(), [])
  return <>{children}</>
}
