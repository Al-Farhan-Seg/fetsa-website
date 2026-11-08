import { useRef } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'

registerScrollTrigger()

/**
 * A thin line along the top edge that fills as the page is read (PRD supporting motion, for
 * article and story pages). Scroll-linked, so it is a ScrollTrigger scrub on the whole document;
 * only `transform` moves. Under reduced motion it is not drawn: the browser's own scrollbar
 * already says where you are.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  const mode = useMotionMode()

  useGSAP(
    () => {
      const el = bar.current
      if (!el || mode === 'reduced') return
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        },
      )
    },
    { dependencies: [mode], revertOnUpdate: true },
  )

  if (mode === 'reduced') return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-header h-1">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-ember" />
    </div>
  )
}
