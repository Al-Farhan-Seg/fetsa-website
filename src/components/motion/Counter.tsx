import { useRef } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { easeOut } from '@/lib/easing'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { dur } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

registerScrollTrigger()

interface CounterProps {
  /** The final value. It is the real text in the page; the count-up only decorates it. */
  to: number
  from?: number
  decimals?: number
  prefix?: string
  suffix?: string
  /** Thousands separators. */
  grouping?: boolean
  className?: string
}

interface NumberFormat {
  decimals: number
  prefix: string
  suffix: string
  grouping: boolean
}

function formatNumber(value: number, { decimals, prefix, suffix, grouping }: NumberFormat) {
  const digits = new Intl.NumberFormat('en', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouping,
  }).format(value)
  return `${prefix}${digits}${suffix}`
}

/**
 * Counts up once as it enters the viewport, slowing into the final number. The final value is
 * always in the DOM for assistive tech, and an invisible copy of it sets the width, so counting
 * moves nothing around. Under reduced motion it just shows the final number.
 */
export function Counter({
  to,
  from = 0,
  decimals = 0,
  prefix = '',
  suffix = '',
  grouping = true,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const mode = useMotionMode()

  const final = formatNumber(to, { decimals, prefix, suffix, grouping })

  useGSAP(
    () => {
      const root = ref.current
      const layer = root?.querySelector<HTMLElement>('[data-counter-value]')
      if (!root || !layer || mode === 'reduced') return
      const formatValue = (value: number) =>
        formatNumber(value, { decimals, prefix, suffix, grouping })
      const state = { value: from }
      layer.textContent = formatValue(from)
      gsap.to(state, {
        value: to,
        duration: dur.slow,
        ease: easeOut,
        scrollTrigger: { trigger: root, start: 'top 90%', toggleActions: 'play none none none' },
        onUpdate: () => {
          layer.textContent = formatValue(state.value)
        },
        onComplete: () => {
          layer.textContent = formatValue(to)
        },
      })
      return () => {
        layer.textContent = formatValue(to)
      }
    },
    {
      scope: ref,
      dependencies: [mode, to, from, decimals, prefix, suffix, grouping],
      revertOnUpdate: true,
    },
  )

  return (
    <span
      ref={ref}
      className={cn('relative inline-block whitespace-nowrap tabular-nums', className)}
    >
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="invisible">
        {final}
      </span>
      <span aria-hidden="true" data-counter-value="" className="absolute inset-0">
        {final}
      </span>
    </span>
  )
}
