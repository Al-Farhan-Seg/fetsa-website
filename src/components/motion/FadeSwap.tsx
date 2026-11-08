import { animate } from 'motion/mini'
import { useEffect, useRef, type ReactNode } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { distance, dur, ease } from '@/lib/motion'

interface FadeSwapProps {
  /** Changes when the content does (a filter was picked); the first value plays nothing. */
  stateKey: string
  className?: string
  children: ReactNode
}

/**
 * A short settle for content that changes in place, such as a filtered list (PRD: "filter
 * transitions"). Motion owns it; the content is visible by default. Under reduced motion it is a
 * 0.2s fade with no travel. Only opacity and transform move.
 */
export function FadeSwap({ stateKey, className, children }: FadeSwapProps) {
  const ref = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const reduced = useMotionMode() === 'reduced'

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const el = ref.current
    if (!el) return
    const controls = animate(
      el,
      reduced
        ? { opacity: [0, 1] }
        : {
            opacity: [0, 1],
            transform: [`translateY(${String(distance.rise / 4)}px)`, 'translateY(0px)'],
          },
      reduced ? { duration: dur.fade, ease: 'linear' } : { duration: dur.quick, ease: ease.out },
    )
    return () => {
      controls.cancel()
      el.style.opacity = ''
      el.style.transform = ''
    }
  }, [stateKey, reduced])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
