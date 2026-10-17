import { useRef, type ReactNode } from 'react'

import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotionMode } from '@/hooks/useMotionMode'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { distance } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

import { Block, type BlockTag } from './shared'

registerScrollTrigger()

type ParallaxRange = 'subtle' | 'drift'

interface ParallaxProps {
  as?: BlockTag
  /** `drift` travels `distance.drift` over the section; `subtle` travels half of it. */
  range?: ParallaxRange
  /** Give the frame its height (an aspect ratio or a min height); the layer fills it. */
  className?: string
  children: ReactNode
}

const travels: Record<ParallaxRange, number> = {
  drift: distance.drift,
  subtle: distance.drift / 2,
}

/**
 * A frame whose content drifts against it as the page scrolls. The layer is made taller than
 * the frame by exactly the travel, so no edge shows. Desktop only: below 768px (PRD: mobile
 * drops heavy parallax) and under reduced motion it is a plain static frame.
 */
export function Parallax({ as = 'div', range = 'drift', className, children }: ParallaxProps) {
  const ref = useRef<HTMLElement>(null)
  const mode = useMotionMode()
  const wide = useMediaQuery('(min-width: 768px)')
  const active = mode === 'full' && wide
  const travel = travels[range]

  useGSAP(
    () => {
      const root = ref.current
      const layer = root?.querySelector<HTMLElement>(':scope > [data-parallax-layer]')
      if (!root || !layer || !active) return
      gsap.fromTo(
        layer,
        { y: -travel / 2 },
        {
          y: travel / 2,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    },
    { scope: ref, dependencies: [active, travel], revertOnUpdate: true },
  )

  return (
    <Block as={as} ref={ref} className={cn('relative overflow-hidden', className)}>
      <div
        data-parallax-layer=""
        className="absolute inset-x-0"
        style={{ insetBlock: active ? -travel / 2 : 0 }}
      >
        {children}
      </div>
    </Block>
  )
}
