import { useRef, type ReactNode } from 'react'

import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { pillarAccentClasses, PillarIcon } from '@/components/ui/pillar-style'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotionMode } from '@/hooks/useMotionMode'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils/cn'
import type { Pillar } from '@/types/content'

const ScrollTrigger = registerScrollTrigger()

/** How dark the obsidian veil over a card gets when it is far from the centre (opacity only). */
const VEIL_MAX = 0.55
/** The smallest a card gets when far from the centre. */
const CARD_MIN_SCALE = 0.92

interface PillarSequenceProps {
  pillars: readonly Pillar[]
  /** The section heading. It sits above the cards, inside the sticky stage on desktop. */
  header: ReactNode
  labelledBy: string
}

interface CardProps {
  pillar: Pillar
  index: number
  veil: boolean
}

function PillarCard({ pillar, index, veil }: CardProps) {
  return (
    <article
      data-card=""
      className={cn(
        'relative flex h-full pillar-card-height flex-col justify-between gap-8 overflow-hidden rounded-md p-6 md:p-8',
        pillarAccentClasses(pillar.accent),
      )}
    >
      <div className="flex items-start justify-between">
        <span className="font-mono text-label">{String(index + 1).padStart(2, '0')}</span>
        {pillar.icon && (
          <span className="grid size-12 place-items-center rounded-pill border border-current">
            <PillarIcon name={pillar.icon} className="size-6" />
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="font-display text-h2 text-balance">{pillar.title}</h3>
        <p className="text-body">{pillar.summary}</p>
      </div>
      {veil && (
        <span
          data-veil=""
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-obsidian opacity-0"
        />
      )}
    </article>
  )
}

/**
 * "What FETSA does" (PRD signature moment 5). Desktop with motion: the section sticks for as
 * long as the cards need to travel sideways (CSS sticky in a tall track, the same technique as
 * the hero: a ScrollTrigger pin cost the route wipe about 160ms at 4x CPU), each card scaling up
 * and losing its veil as it reaches the centre. Phones: a snap-scrolling carousel. Reduced
 * motion on desktop: a plain grid. Every card is in the DOM and readable in all three.
 * Only transform and opacity move.
 */
export function PillarSequence({ pillars, header, labelledBy }: PillarSequenceProps) {
  const mode = useMotionMode()
  const wide = useMediaQuery('(min-width: 1024px)')
  const sequence = wide && mode === 'full'
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const trackEl = track.current
      const stageEl = stage.current
      const listEl = list.current
      const barEl = bar.current
      if (!sequence || !trackEl || !stageEl || !listEl || !barEl) return

      const items = Array.from(listEl.children) as HTMLElement[]
      const cards = items.map((item) => item.querySelector<HTMLElement>('[data-card]'))
      const veils = items.map((item) => item.querySelector<HTMLElement>('[data-veil]'))
      let travel = 0
      let middle = 0
      let pitch = 1
      let centres: number[] = []

      // Layout offsets ignore transforms, so these stay true while the list moves.
      const measure = () => {
        centres = items.map((item) => item.offsetLeft + item.offsetWidth / 2)
        travel = Math.max(0, (centres.at(-1) ?? 0) - (centres[0] ?? 0))
        pitch = centres.length > 1 ? (centres[1] ?? 0) - (centres[0] ?? 0) : 1
        middle = stageEl.clientWidth / 2
        trackEl.style.height = `${String(travel + stageEl.clientHeight)}px`
      }

      const apply = (progress: number) => {
        const shift = progress * travel
        centres.forEach((centre, index) => {
          const focus = gsap.utils.clamp(0, 1, 1 - Math.abs(centre - shift - middle) / pitch)
          const veil = veils[index]
          const card = cards[index]
          if (veil) gsap.set(veil, { opacity: VEIL_MAX * (1 - focus) })
          if (card) gsap.set(card, { scale: CARD_MIN_SCALE + (1 - CARD_MIN_SCALE) * focus })
        })
        gsap.set(barEl, { scaleX: progress })
      }

      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)

      gsap.fromTo(
        listEl,
        { x: 0 },
        {
          x: () => -travel,
          ease: 'none',
          scrollTrigger: {
            trigger: trackEl,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              apply(self.progress)
            },
            onRefresh: (self) => {
              apply(self.progress)
            },
          },
        },
      )
      apply(0)

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure)
        trackEl.style.height = ''
      }
    },
    { scope: track, dependencies: [sequence, pillars.length], revertOnUpdate: true },
  )

  return (
    <div ref={track}>
      <Section
        ref={stage}
        surface="obsidian"
        rhythm="none"
        contained={false}
        aria-labelledby={labelledBy}
        className={cn(
          'overflow-hidden',
          sequence
            ? 'sticky top-0 flex h-svh flex-col justify-center pt-header pb-6'
            : 'py-section',
        )}
      >
        <Container>{header}</Container>
        <div
          {...(wide
            ? {}
            : { role: 'region', 'aria-label': 'Focus areas, scroll sideways', tabIndex: 0 })}
          className={cn(
            sequence
              ? 'overflow-hidden'
              : 'snap-x snap-mandatory scroll-px-gutter overflow-x-auto pb-4 lg:mx-auto lg:max-w-page lg:overflow-visible lg:px-gutter',
          )}
        >
          <ul
            ref={list}
            className={cn(
              'flex gap-block',
              sequence ? 'w-max pillar-pad' : 'px-gutter lg:grid lg:grid-cols-3 lg:px-0',
            )}
          >
            {pillars.map((pillar, index) => (
              <li
                key={pillar.id}
                className={cn(sequence ? 'pillar-card' : 'pillar-card-phone snap-start lg:w-auto')}
              >
                <PillarCard pillar={pillar} index={index} veil={sequence} />
              </li>
            ))}
          </ul>
        </div>
        {sequence && (
          <Container className="mt-6">
            <div aria-hidden className="h-px bg-line">
              <div ref={bar} className="h-px origin-left scale-x-0 bg-spark" />
            </div>
          </Container>
        )}
      </Section>
    </div>
  )
}
