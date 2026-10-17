import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/Button'
import { useMotionMode } from '@/hooks/useMotionMode'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { scroll, velocity } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

const ScrollTrigger = registerScrollTrigger()

/** How fast the scroll speed-up fades once scrolling stops, in 1/seconds. */
const BOOST_DECAY = 3
/** A frame longer than this is clamped, so a backgrounded tab does not make the strip jump. */
const MAX_FRAME_MS = 100

interface MarqueeProps {
  /** One set of items. The strip repeats it as many times as the width needs. */
  children: ReactNode
  speed?: keyof typeof velocity
  /** Which way the strip travels while the page scrolls down; scrolling up reverses it. */
  direction?: 'left' | 'right'
  /** Shows the pause button (WCAG 2.2.2). Leave it on unless the strip stops by itself. */
  pausable?: boolean
  className?: string
}

/**
 * An endlessly travelling strip. It runs only while on screen, pauses while hovered or focused,
 * and reverses with the scroll direction, speeding up with scroll velocity. Moving content gets
 * a visible pause button. Copies are hidden from assistive tech and inert. Under reduced motion
 * it is the same items in a static wrapping row.
 */
export function Marquee({
  children,
  speed = 'calm',
  direction = 'left',
  pausable = true,
  className,
}: MarqueeProps) {
  const mode = useMotionMode()
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const [copies, setCopies] = useState(2)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  // Enough copies that the strip is always wider than its frame.
  useEffect(() => {
    const root = rootRef.current
    const group = groupRef.current
    if (mode === 'reduced' || !root || !group) return
    const measure = () => {
      setCopies(Math.max(2, Math.ceil(root.clientWidth / Math.max(group.offsetWidth, 1)) + 1))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(group)
    return () => {
      observer.disconnect()
    }
  }, [mode])

  useGSAP(
    () => {
      const root = rootRef.current
      const track = trackRef.current
      const group = groupRef.current
      if (mode === 'reduced' || !root || !track || !group) return

      const sign = direction === 'left' ? -1 : 1
      const state = { x: 0, width: group.offsetWidth, scrollDirection: 1, boost: 1, held: false }

      const tick = (_time: number, deltaMs: number) => {
        const seconds = Math.min(deltaMs, MAX_FRAME_MS) / 1000
        state.boost = 1 + (state.boost - 1) * Math.max(0, 1 - BOOST_DECAY * seconds)
        if (pausedRef.current || state.held || state.width === 0) return
        state.x = gsap.utils.wrap(
          -state.width,
          0,
          state.x + sign * state.scrollDirection * velocity[speed] * state.boost * seconds,
        )
        gsap.set(track, { x: state.x })
      }

      let ticking = false
      const toggle = (active: boolean) => {
        if (active && !ticking) gsap.ticker.add(tick)
        else if (!active && ticking) gsap.ticker.remove(tick)
        ticking = active
      }

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          toggle(self.isActive)
        },
        onUpdate: (self) => {
          state.scrollDirection = self.direction
          const lift = Math.min(Math.abs(self.getVelocity()) / scroll.boostVelocity, 1)
          state.boost = Math.max(state.boost, 1 + (scroll.boostMax - 1) * lift)
        },
      })
      toggle(trigger.isActive)

      const resize = new ResizeObserver(() => {
        state.width = group.offsetWidth
      })
      resize.observe(group)

      const hold = (event: Event) => {
        if (event.type === 'pointerenter' && (event as PointerEvent).pointerType !== 'mouse') return
        state.held = true
      }
      const release = () => {
        state.held = false
      }
      root.addEventListener('pointerenter', hold)
      root.addEventListener('pointerleave', release)
      root.addEventListener('focusin', hold)
      root.addEventListener('focusout', release)

      return () => {
        toggle(false)
        resize.disconnect()
        root.removeEventListener('pointerenter', hold)
        root.removeEventListener('pointerleave', release)
        root.removeEventListener('focusin', hold)
        root.removeEventListener('focusout', release)
        gsap.set(track, { clearProps: 'transform' })
      }
    },
    { scope: rootRef, dependencies: [mode, speed, direction], revertOnUpdate: true },
  )

  if (mode === 'reduced') {
    return (
      <div className={cn('flex flex-wrap items-center gap-x-8 gap-y-4', className)}>{children}</div>
    )
  }

  return (
    <div ref={rootRef} className={className}>
      <div className="overflow-hidden">
        <div ref={trackRef} className="flex w-max">
          {Array.from({ length: copies }, (_, index) => (
            <div
              key={index}
              ref={index === 0 ? groupRef : undefined}
              aria-hidden={index === 0 ? undefined : true}
              inert={index === 0 ? undefined : true}
              className="flex shrink-0 items-center gap-8 pe-8"
            >
              {children}
            </div>
          ))}
        </div>
      </div>
      {pausable && (
        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            aria-label={paused ? 'Play moving content' : 'Pause moving content'}
            onClick={() => {
              setPaused((value) => !value)
            }}
          >
            {paused ? (
              <Play aria-hidden className="size-4" />
            ) : (
              <Pause aria-hidden className="size-4" />
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
