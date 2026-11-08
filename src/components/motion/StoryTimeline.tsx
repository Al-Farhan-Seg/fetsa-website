import { useRef } from 'react'

import { Container } from '@/components/layout/Container'
import { Section } from '@/components/layout/Section'
import { StoryBeatContent } from '@/components/sections/story/StoryBeatContent'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotionMode } from '@/hooks/useMotionMode'
import { gsap, registerDrawSVG, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { distance } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'
import type { StoryBeatView } from '@/lib/content/story'

import { Reveal } from './Reveal'

const ScrollTrigger = registerScrollTrigger()
registerDrawSVG()

/** How much scrolling one beat gets, as a share of the stage's height. */
const SCROLL_PER_BEAT = 0.85
/** A node is lit once the line has reached it, and dim before. */
const NODE_DIM = 0.35

interface StoryTimelineProps {
  beats: readonly StoryBeatView[]
  /** Id of the heading that names the timeline. */
  labelledBy: string
}

/**
 * Our Story (PRD signature: pinned timeline panels, a drawn path between beats). The page's one
 * pinned sequence. Desktop with motion: CSS sticky in a tall track (the hero's technique), the
 * spine drawing itself down the left and one beat at a time rising in and out on the right, all
 * of them stacked in the DOM so a screen reader reads every beat in order. Phones, tablets and
 * reduced motion: a plain vertical list, each beat revealed as it arrives (a 0.2s fade under
 * reduced motion). Only `transform`, `opacity` and the stroke draw move.
 */
export function StoryTimeline({ beats, labelledBy }: StoryTimelineProps) {
  const mode = useMotionMode()
  const wide = useMediaQuery('(min-width: 1024px)')
  const sequence = wide && mode === 'full'
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const spine = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const path = useRef<SVGPathElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const count = beats.length

  useGSAP(
    () => {
      const trackEl = track.current
      const stageEl = stage.current
      const spineEl = spine.current
      const svgEl = svg.current
      const pathEl = path.current
      const listEl = list.current
      if (!sequence || !trackEl || !stageEl || !spineEl || !svgEl || !pathEl || !listEl) return

      const panels = Array.from(listEl.children) as HTMLElement[]
      const nodes = Array.from(spineEl.querySelectorAll<HTMLElement>('[data-node]'))

      // DrawSVG measures a real path, so the SVG is sized in pixels, not stretched.
      const measure = () => {
        const height = spineEl.clientHeight
        svgEl.setAttribute('viewBox', `0 0 4 ${String(height)}`)
        svgEl.setAttribute('height', String(height))
        pathEl.setAttribute('d', `M2 0V${String(height)}`)
        const travel = (count - 1) * stageEl.clientHeight * SCROLL_PER_BEAT
        trackEl.style.height = `${String(travel + stageEl.clientHeight)}px`
      }

      const apply = (progress: number) => {
        const position = progress * (count - 1)
        panels.forEach((panel, index) => {
          const offset = position - index
          gsap.set(panel, {
            opacity: gsap.utils.clamp(0, 1, 1.5 - 2 * Math.abs(offset)),
            y: -gsap.utils.clamp(-1, 1, offset) * distance.rise,
          })
        })
        nodes.forEach((node, index) => {
          gsap.set(node, { opacity: position >= index - 0.05 ? 1 : NODE_DIM })
        })
        gsap.set(pathEl, { drawSVG: `0% ${String(progress * 100)}%` })
      }

      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)

      ScrollTrigger.create({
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
      })
      apply(0)

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure)
        trackEl.style.height = ''
        gsap.set(panels, { clearProps: 'opacity,transform' })
      }
    },
    { scope: track, dependencies: [sequence, count], revertOnUpdate: true },
  )

  if (!sequence) {
    return (
      <Section surface="obsidian" aria-labelledby={labelledBy}>
        <ol className="flex flex-col">
          {beats.map((beat, index) => (
            <li key={beat.id} className="group flex gap-5 md:gap-8">
              <div aria-hidden className="flex flex-col items-center">
                <span className="mt-3 size-3 shrink-0 rounded-pill bg-spark" />
                <span className="mt-2 w-px flex-1 bg-line group-last:hidden" />
              </div>
              <Reveal className="pb-section-tight group-last:pb-0">
                <StoryBeatContent beat={beat} number={index + 1} />
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>
    )
  }

  return (
    <div ref={track}>
      <Section
        ref={stage}
        surface="obsidian"
        rhythm="none"
        contained={false}
        aria-labelledby={labelledBy}
        className="sticky top-0 flex h-svh items-center overflow-hidden pt-header pb-6"
      >
        <Container className="grid grid-cols-12 items-center gap-block">
          <div className="col-span-3">
            <div ref={spine} className="relative story-spine-height">
              <svg
                ref={svg}
                aria-hidden
                width="4"
                className="absolute top-0 left-1 overflow-visible text-spark"
              >
                <path ref={path} fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              {beats.map((beat, index) => (
                <div
                  key={beat.id}
                  data-node=""
                  className="absolute left-0 flex -translate-y-1/2 items-center gap-4"
                  style={{ top: `${String((index / Math.max(1, count - 1)) * 100)}%` }}
                >
                  <span aria-hidden className="size-3 rounded-pill bg-spark" />
                  <span className="font-mono text-label text-muted">{beat.marker}</span>
                </div>
              ))}
            </div>
          </div>
          <ol ref={list} className="col-span-9 grid">
            {beats.map((beat, index) => (
              <li
                key={beat.id}
                className={cn('col-start-1 row-start-1', index > 0 && 'opacity-0')}
              >
                <StoryBeatContent beat={beat} number={index + 1} staged />
              </li>
            ))}
          </ol>
        </Container>
      </Section>
    </div>
  )
}
