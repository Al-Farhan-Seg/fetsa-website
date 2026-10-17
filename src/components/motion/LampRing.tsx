import { animate } from 'motion/mini'
import { useLayoutEffect, useRef } from 'react'

import { Stamp } from '@/components/ui/Stamp'
import { useMotionMode } from '@/hooks/useMotionMode'
import { dur, ease } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

interface LampRingProps {
  /** The words set round the ring. */
  label: string
  className?: string
}

/** The lamp's opacity as it comes on: three flickers, then steady. */
const FLICKER = [0, 1, 0.15, 1, 0.45, 1]

/**
 * The 404's zero: the seal's ring device with a lamp in its centre. Once, on mount, the ring turns
 * into place and the lamp flickers on; then it rests (no loop, so an idle tab costs nothing).
 * It is 0.72em across, so set it in a line of display type. Under reduced motion it is simply
 * there and lit. Content is visible by default; the start state
 * is applied before the first paint.
 */
export function LampRing({ label, className }: LampRingProps) {
  const mode = useMotionMode()
  const ringRef = useRef<HTMLDivElement>(null)
  const lampRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const ring = ringRef.current
    const lamp = lampRef.current
    if (!ring || !lamp || mode === 'reduced') return
    ring.style.transform = 'rotate(-45deg)'
    lamp.style.opacity = '0'
    const turning = animate(
      ring,
      { transform: ['rotate(-45deg)', 'rotate(0deg)'] },
      { duration: dur.slow, ease: ease.out },
    )
    const lighting = animate(
      lamp,
      { opacity: FLICKER },
      { duration: dur.base, delay: dur.quick, ease: 'linear' },
    )
    return () => {
      turning.stop()
      lighting.stop()
      ring.style.transform = ''
      lamp.style.opacity = ''
    }
  }, [mode])

  return (
    // It sizes itself from the surrounding type, so it stands in for a numeral. Tracking is reset
    // because display type is set tight, and the ring's lettering inherits it.
    <div
      aria-hidden
      className={cn('tracking-normal', className)}
      style={{ width: '0.72em', height: '0.72em' }}
    >
      <div ref={ringRef} className="relative size-full">
        <Stamp label={label} className="size-full" />
        <span
          ref={lampRef}
          className="absolute top-1/2 left-1/2 aspect-square w-1/4 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-spark"
        />
      </div>
    </div>
  )
}
