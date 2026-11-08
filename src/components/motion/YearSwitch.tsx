import { animate } from 'motion/mini'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

import { useMotionMode } from '@/hooks/useMotionMode'
import { distance, dur, ease, spring, stagger } from '@/lib/motion'

/**
 * The cabinet year switch (PRD signature moment 6), owned by Motion. It uses `motion/mini`, the
 * small imperative animator the route wipe already ships, not the layout-animation bundle: that
 * one cost about 45KB gzipped on this route and broke the 180KB budget.
 *
 * `YearSwitch` swaps its content by key. The outgoing items stagger out downward, the content
 * swaps, the incoming items stagger in on a spring. `YearIndicator` is the selected year's fill:
 * when it appears in a new chip it plays from where the old one was (a FLIP), so it slides along
 * the rail. Only opacity and transform move. Under reduced motion every item crossfades over
 * 0.2s and nothing travels.
 */

const ITEM = '[data-switch-item]'

interface YearSwitchProps {
  /** Changes when the content should swap: the year, or a marker for "no records". */
  stateKey: string | number
  className?: string
  children: ReactNode
}

export function YearSwitch({ stateKey, className, children }: YearSwitchProps) {
  const reduced = useMotionMode() === 'reduced'
  const root = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState({ key: stateKey, children })
  const latest = useRef({ key: stateKey, children })
  const swapping = useRef(false)
  const entered = useRef<string | number | null>(null)

  useLayoutEffect(() => {
    latest.current = { key: stateKey, children }
  })

  // Swap: out, then the new content, which the effect below brings in.
  useLayoutEffect(() => {
    if (stateKey === shown.key || swapping.current) return
    swapping.current = true
    const items = Array.from(root.current?.querySelectorAll<HTMLElement>(ITEM) ?? [])
    void (async () => {
      await Promise.all(
        items.map((el, index) =>
          animate(
            el,
            reduced
              ? { opacity: [1, 0] }
              : {
                  opacity: [1, 0],
                  transform: ['translateY(0px)', `translateY(${String(distance.rise / 2)}px)`],
                },
            {
              duration: reduced ? dur.fade : dur.instant,
              delay: reduced ? 0 : index * stagger.tight,
              ease: 'linear',
            },
          ).finished.catch(() => undefined),
        ),
      )
      flushSync(() => {
        setShown(latest.current)
      })
      swapping.current = false
    })()
  }, [stateKey, shown.key, reduced])

  // Bring the shown content in, once per key (also on first mount).
  useLayoutEffect(() => {
    if (entered.current === shown.key) return
    entered.current = shown.key
    const items = Array.from(root.current?.querySelectorAll<HTMLElement>(ITEM) ?? [])
    for (const el of items) el.style.opacity = '0'
    items.forEach((el, index) => {
      void animate(
        el,
        reduced
          ? { opacity: [0, 1] }
          : {
              opacity: [0, 1],
              transform: [`translateY(${String(distance.rise)}px)`, 'translateY(0px)'],
            },
        reduced
          ? { duration: dur.fade, ease: 'linear' }
          : { delay: index * stagger.base, type: 'spring', ...spring },
      ).finished.then(
        () => {
          el.style.opacity = ''
          el.style.transform = ''
        },
        () => undefined,
      )
    })
  }, [shown.key, reduced])

  return (
    <div ref={root} className={className}>
      {stateKey === shown.key ? children : shown.children}
    </div>
  )
}

interface YearSwitchItemProps {
  as?: 'li' | 'div'
  className?: string
  children: ReactNode
}

/** One thing that staggers with its siblings. Must sit inside a `YearSwitch`. */
export function YearSwitchItem({ as = 'li', className, children }: YearSwitchItemProps) {
  const Tag = as
  return (
    <Tag data-switch-item="" className={className}>
      {children}
    </Tag>
  )
}

// Where the indicator last was, in viewport coordinates, kept across the unmount of one chip's
// indicator and the mount of the next one's. It remembers which element left it, so React's
// development double-mount (mount, clean up, mount again) cannot mistake an indicator's own
// position for the old chip's.
let previous: { el: HTMLElement; rect: DOMRect } | null = null

/** The selected year's fill. Render it only in the selected chip: it plays in from the old chip's place. */
export function YearIndicator() {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useMotionMode() === 'reduced'

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const from = previous && previous.el !== el ? previous.rect : null
    previous = null
    if (from && !reduced) {
      const to = el.getBoundingClientRect()
      void animate(
        el,
        {
          transform: [
            `translate(${String(from.left - to.left)}px, ${String(from.top - to.top)}px) scale(${String(from.width / to.width)}, ${String(from.height / to.height)})`,
            'translate(0px, 0px) scale(1, 1)',
          ],
        },
        { duration: dur.base, ease: ease.out },
      )
    }
    return () => {
      previous = { el, rect: el.getBoundingClientRect() }
    }
  }, [reduced])

  return <span ref={ref} className="absolute inset-0 origin-top-left rounded-pill bg-fg" />
}
