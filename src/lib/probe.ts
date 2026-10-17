import { inspectGsap } from '@/lib/gsap'
import { countLenisInstances } from '@/lib/scroll'

/*
 * Dev-only leak probe, read by `npm run verify:motion` (and by hand in the console as
 * `window.__motion.snapshot()`). main.tsx imports this only when `import.meta.env.DEV` is true,
 * so it never reaches the production bundle.
 */

const WATCHED = ['scroll', 'resize', 'wheel', 'pointermove'] as const
type Watched = (typeof WATCHED)[number]

export interface MotionSnapshot {
  /** ScrollTriggers alive right now. */
  triggers: number
  /** Of those, how many point at an element that has left the document. Must be 0. */
  orphaned: number
  /** Callbacks on gsap.ticker. */
  tickerListeners: number
  /** Tweens still on the global timeline (nested ones included). */
  tweens: number
  /** Lenis instances alive. 0 (reduced motion) or 1. */
  lenis: number
  /** Net listeners on window and document, by event type. */
  listeners: Record<Watched, number>
}

declare global {
  interface Window {
    __motion?: { snapshot: () => MotionSnapshot }
  }
}

const isWatched = (type: string): type is Watched => (WATCHED as readonly string[]).includes(type)

export function installProbe() {
  // One entry per (target, type, listener, capture), the same identity the DOM uses.
  const live = new Map<Watched, WeakMap<object, Set<string>>>()
  const ids = new WeakMap<object, number>()
  let nextId = 0
  const idOf = (listener: object) => {
    let id = ids.get(listener)
    if (id === undefined) {
      id = nextId
      nextId += 1
      ids.set(listener, id)
    }
    return id
  }
  const counts: Record<Watched, number> = { scroll: 0, resize: 0, wheel: 0, pointermove: 0 }
  const targets = new Set<EventTarget>([window, document])

  const keyOf = (listener: EventListenerOrEventListenerObject, options?: unknown) => {
    const capture =
      typeof options === 'boolean'
        ? options
        : typeof options === 'object' && options !== null && 'capture' in options
          ? Boolean(options.capture)
          : false
    return `${String(idOf(listener))}:${String(capture)}`
  }

  // Both are always invoked with `.call(this, ...)` below, so `this` is never lost.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const add = EventTarget.prototype.addEventListener
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const remove = EventTarget.prototype.removeEventListener

  EventTarget.prototype.addEventListener = function (
    this: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ) {
    if (listener && targets.has(this) && isWatched(type)) {
      let byTarget = live.get(type)
      if (!byTarget) {
        byTarget = new WeakMap()
        live.set(type, byTarget)
      }
      let keys = byTarget.get(this)
      if (!keys) {
        keys = new Set()
        byTarget.set(this, keys)
      }
      const key = keyOf(listener, options)
      if (!keys.has(key)) {
        keys.add(key)
        counts[type] += 1
      }
    }
    add.call(this, type, listener, options)
  }

  EventTarget.prototype.removeEventListener = function (
    this: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ) {
    if (listener && targets.has(this) && isWatched(type)) {
      const keys = live.get(type)?.get(this)
      const key = keyOf(listener, options)
      if (keys?.delete(key)) counts[type] -= 1
    }
    remove.call(this, type, listener, options)
  }

  window.__motion = {
    snapshot: () => ({
      ...inspectGsap(),
      lenis: countLenisInstances(),
      listeners: { ...counts },
    }),
  }
}
