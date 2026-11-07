import { useRef } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { easeOut } from '@/lib/easing'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { distance, dur, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

registerScrollTrigger()

export interface StructureTier {
  id: string
  label: string
  note: string
}

interface StructureDiagramProps {
  /** The executive first, then the two bodies that sit beneath it. */
  tiers: readonly StructureTier[]
  /** Said out loud under the diagram: the structure is a proposal until FETSA confirms it. */
  caption: string
}

function Node({ tier, className }: { tier: StructureTier; className?: string }) {
  return (
    <div data-node="" className={cn('rounded-md border border-edge p-5', className)}>
      <h3 className="font-display text-h3 text-balance">{tier.label}</h3>
      <p className="mt-2 text-small text-muted">{tier.note}</p>
    </div>
  )
}

/**
 * The association's structure as a diagram, not a paragraph: the executive on top, two bodies
 * beneath, joined by hairlines that draw themselves as it enters view (GSAP, scaling from their start)
 * while the three boxes rise in. From md up the hairlines span the grid; on a phone
 * the boxes simply stack. Under reduced motion it is the finished diagram, static.
 */
export function StructureDiagram({ tiers, caption }: StructureDiagramProps) {
  const root = useRef<HTMLElement>(null)
  const mode = useMotionMode()
  const [top, left, right] = tiers

  useGSAP(
    () => {
      const el = root.current
      if (!el || mode === 'reduced') return
      const nodes = el.querySelectorAll('[data-node]')
      const stem = el.querySelector('[data-line=stem]')
      const bar = el.querySelector('[data-line=bar]')
      const drops = el.querySelectorAll('[data-line=drop]')
      const tl = gsap.timeline({
        defaults: { ease: easeOut },
        scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none none' },
      })
      const rise = { y: distance.rise, opacity: 0, clearProps: 'transform,opacity' }
      // The hairlines draw by scaling from their start (transform only): stem, bar, then drops.
      tl.from(nodes[0] ?? [], { ...rise, duration: dur.base }, 0)
        .from(stem ?? [], { scaleY: 0, duration: dur.quick }, dur.quick)
        .from(bar ?? [], { scaleX: 0, duration: dur.quick }, dur.quick * 2)
        .from(drops, { scaleY: 0, duration: dur.quick }, dur.quick * 3)
        .from(
          Array.from(nodes).slice(1),
          { ...rise, duration: dur.base, stagger: stagger.base },
          dur.quick * 3,
        )
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  )

  if (!top || !left || !right) return null

  return (
    <figure ref={root} className="text-fg">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="flex md:col-span-2 md:justify-center">
          <Node tier={top} className="w-full md:max-w-md" />
        </div>
        <div aria-hidden className="relative hidden h-16 text-muted md:col-span-2 md:block">
          <span
            data-line="stem"
            className="absolute top-0 left-1/2 h-1/2 w-px origin-top bg-current"
          />
          <span
            data-line="bar"
            className="absolute top-1/2 left-1/4 h-px w-1/2 origin-center bg-current"
          />
          <span
            data-line="drop"
            className="absolute top-1/2 left-1/4 h-1/2 w-px origin-top bg-current"
          />
          <span
            data-line="drop"
            className="absolute top-1/2 left-3/4 h-1/2 w-px origin-top bg-current"
          />
        </div>
        <div className="mt-4 md:mt-0 md:px-2">
          <Node tier={left} className="h-full" />
        </div>
        <div className="mt-4 md:mt-0 md:px-2">
          <Node tier={right} className="h-full" />
        </div>
      </div>
      <figcaption className="mt-6 font-mono text-label text-muted uppercase">{caption}</figcaption>
    </figure>
  )
}
