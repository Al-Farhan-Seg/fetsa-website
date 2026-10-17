import { animate } from 'motion/mini'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

import { useMotionMode } from '@/hooks/useMotionMode'
import { dur, ease, transition } from '@/lib/motion'
import { refreshScrollTriggers, scrollToTop } from '@/lib/scroll'

/** How long the cover may wait for the next route's code, so the whole wipe stays under 0.8s. */
const HOLD_MS = Math.max(0, transition.ceiling - 2 * dur.quick) * 1000

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

const nextFrames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => {
      if (left === 0) resolve()
      else
        requestAnimationFrame(() => {
          step(left - 1)
        })
    }
    step(count)
  })

interface PageTransitionProps<T> {
  /** What the app is showing now (for the router: its location). */
  value: T
  /** Two values with the same key are the same page: no wipe between them. */
  keyOf: (value: T) => string
  /** Starts loading the next page's code while the cover comes down; the swap waits for it. */
  beforeSwap?: (value: T) => Promise<unknown>
  /**
   * Renders a page from a value. It is called with the old value until the cover is down, and
   * only again when that value changes, so pass a stable function (declared outside the
   * component): a new function every render would re-render the whole old page on each
   * navigation, which delays the wipe.
   */
  children: (shown: T) => ReactNode
}

/**
 * The route wipe: a rust panel covers the screen, the page swaps underneath, the panel clears.
 * Under the cover scroll returns to the top and ScrollTrigger measures again; afterwards focus
 * moves to the new page and its heading is announced. Cover and clear are each `dur.quick`, so
 * the wipe is 0.7s. Under reduced motion there is no panel: the page crossfades over 0.2s.
 */
export function PageTransition<T>({ value, keyOf, beforeSwap, children }: PageTransitionProps<T>) {
  const mode = useMotionMode()
  const [shown, setShown] = useState(value)
  const [announcement, setAnnouncement] = useState('')
  const page = useMemo(() => children(shown), [children, shown])
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const shownRef = useRef(value)
  const latest = useRef(value)
  const modeRef = useRef(mode)
  const busy = useRef(false)
  const alive = useRef(false)
  const isAlive = () => alive.current

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    latest.current = value
    if (busy.current || keyOf(value) === keyOf(shownRef.current)) return
    const panel = panelRef.current
    const content = contentRef.current
    if (!panel || !content) return
    busy.current = true
    // A hook for the verify scripts: set from the first cover until the last clear.
    document.documentElement.dataset.wipe = 'running'

    const cover = async (reduced: boolean) => {
      if (reduced) {
        await animate(content, { opacity: [1, 0] }, { duration: dur.fade, ease: 'linear' })
        return
      }
      panel.style.willChange = 'transform'
      panel.style.pointerEvents = 'auto'
      await animate(
        panel,
        { transform: ['translateY(100%)', 'translateY(0%)'] },
        { duration: dur.quick, ease: ease.inOut },
      )
    }

    const clear = async (reduced: boolean) => {
      if (reduced) {
        await animate(content, { opacity: [0, 1] }, { duration: dur.fade, ease: 'linear' })
        content.style.opacity = ''
        return
      }
      await animate(
        panel,
        { transform: ['translateY(0%)', 'translateY(-100%)'] },
        { duration: dur.quick, ease: ease.out },
      )
      panel.style.transform = 'translateY(100%)'
      panel.style.willChange = ''
      panel.style.pointerEvents = ''
    }

    void (async () => {
      while (isAlive() && keyOf(latest.current) !== keyOf(shownRef.current)) {
        const reduced = modeRef.current === 'reduced'
        const upcoming = latest.current
        const preload = beforeSwap?.(upcoming).catch(() => undefined) ?? Promise.resolve()
        performance.mark('wipe:start')
        await cover(reduced)
        performance.mark('wipe:covered')
        await Promise.race([preload, wait(HOLD_MS)])
        performance.mark('wipe:loaded')
        if (!isAlive()) break

        const next = latest.current
        shownRef.current = next
        flushSync(() => {
          setShown(next)
        })
        performance.mark('wipe:swapped')
        scrollToTop()
        // The clear starts at once; the triggers are measured one frame later, while the panel is
        // still covering most of the screen, so the frame wait costs no time.
        const cleared = clear(reduced)
        await nextFrames(1)
        refreshScrollTriggers()
        performance.mark('wipe:refreshed')
        await cleared
        performance.mark('wipe:cleared')
        refreshScrollTriggers()

        const main = document.getElementById('main')
        main?.focus({ preventScroll: true })
        setAnnouncement(document.querySelector('main h1')?.textContent ?? document.title)
      }
      busy.current = false
      delete document.documentElement.dataset.wipe
    })()
  }, [value, keyOf, beforeSwap])

  return (
    <>
      <div ref={contentRef}>{page}</div>
      <div
        ref={panelRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-overlay bg-rust-700"
        style={{ transform: 'translateY(100%)' }}
      />
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </>
  )
}
