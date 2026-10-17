import Lenis from 'lenis'

import { scroll } from '@/lib/motion'
import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/motion-preference'

/*
 * Lenis is the single scroll authority (PRD). This module owns the one instance; nothing else
 * listens to raw scroll. It lives in the entry chunk and works without GSAP: a small
 * requestAnimationFrame loop drives it until `attachScrollDriver` hands the ticking to GSAP's
 * ticker, so ScrollTrigger and Lenis never disagree about the frame.
 *
 * Touch devices keep native scrolling (`syncTouch: false`): JS-driven touch scroll is the first
 * thing to cost frames on a mid-range phone. Reduced motion creates no instance at all.
 */

export interface ScrollDriver {
  /** Calls `callback(seconds)` every frame; returns the function that stops it. */
  tick: (callback: (seconds: number) => void) => () => void
  /** Called on every Lenis scroll event (ScrollTrigger.update). */
  onScroll: () => void
  /** Measure every scroll trigger again (ScrollTrigger.refresh). */
  refresh: () => void
}

let lenis: Lenis | null = null
let instances = 0
let consumers = 0
let locks = 0
let driver: ScrollDriver | null = null
let stopTicking: (() => void) | null = null
let stopWatching: (() => void) | null = null

function drive() {
  stopTicking?.()
  stopTicking = null
  if (!lenis) return
  const instance = lenis
  if (driver) {
    stopTicking = driver.tick((seconds) => {
      instance.raf(seconds * 1000)
    })
    return
  }
  let frame = 0
  const loop = (time: number) => {
    instance.raf(time)
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)
  stopTicking = () => {
    cancelAnimationFrame(frame)
  }
}

function create() {
  if (lenis) return
  lenis = new Lenis({
    autoRaf: false,
    lerp: scroll.lerp,
    syncTouch: false,
    anchors: true,
  })
  instances += 1
  lenis.on('scroll', () => {
    driver?.onScroll()
  })
  if (locks > 0) lenis.stop()
  drive()
}

function destroy() {
  stopTicking?.()
  stopTicking = null
  if (lenis) {
    lenis.destroy()
    instances -= 1
  }
  lenis = null
}

function sync() {
  if (prefersReducedMotion()) destroy()
  else create()
}

/** Called by `registerScrollTrigger`: from now on GSAP's ticker drives Lenis. */
export function attachScrollDriver(next: ScrollDriver) {
  driver = next
  drive()
}

/**
 * Start smooth scrolling for as long as the caller is mounted. Reference counted, so React's
 * StrictMode double mount and nested providers cannot create a second instance.
 */
export function startScroll(): () => void {
  consumers += 1
  if (consumers === 1) {
    sync()
    stopWatching = subscribeReducedMotion(sync)
  }
  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    consumers -= 1
    if (consumers === 0) {
      stopWatching?.()
      stopWatching = null
      destroy()
    }
  }
}

/**
 * Measure scroll triggers again, for example after a route commit. A no-op until a route has
 * registered ScrollTrigger. It lives here, not in gsap.ts, so the entry chunk can call it without
 * pulling GSAP in.
 */
export function refreshScrollTriggers() {
  driver?.refresh()
}

export function getLenis(): Lenis | null {
  return lenis
}

/** Back to the top, instantly. Used under the route wipe. */
export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}

/** Modals and the mobile menu: freeze the page behind them. Counted, so they can nest. */
export function lockScroll() {
  locks += 1
  lenis?.stop()
  // Reduced motion has no Lenis to stop, and touch scrolling is native: clip the page itself.
  document.documentElement.classList.add('scroll-locked')
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) {
    lenis?.start()
    document.documentElement.classList.remove('scroll-locked')
  }
}

/** Live instance count, for the dev probe: it must be 0 or 1, never more. */
export function countLenisInstances(): number {
  return instances
}
