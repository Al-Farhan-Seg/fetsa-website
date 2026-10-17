import { useEffect, useState } from 'react'

/**
 * True once the page has scrolled past `offset` pixels: the header's solid state. One
 * ScrollTrigger (PRD), created after first paint through a dynamic import so GSAP stays out of
 * the entry chunk; until it loads the header simply shows its top state. It is killed with the
 * component, so route changes cannot leak it.
 */
export function useScrolled(offset: number): boolean {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let cancelled = false
    let kill: (() => void) | undefined

    void import('@/lib/gsap').then(({ registerScrollTrigger }) => {
      if (cancelled) return
      const ScrollTrigger = registerScrollTrigger()
      const trigger = ScrollTrigger.create({
        start: offset,
        end: 'max',
        onToggle: (self) => {
          setScrolled(self.isActive)
        },
      })
      setScrolled(trigger.isActive)
      kill = () => {
        trigger.kill()
      }
    })

    return () => {
      cancelled = true
      kill?.()
    }
  }, [offset])

  return scrolled
}
