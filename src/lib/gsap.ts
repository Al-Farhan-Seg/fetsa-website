import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { Observer } from 'gsap/Observer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

import { attachScrollDriver } from '@/lib/scroll'

/*
 * The only module that registers GSAP plugins (PRD). One function per plugin, each idempotent;
 * a route chunk calls only the ones it uses, and the bundler drops the rest, so a route pays for
 * ScrollTrigger (45KB gzipped with core) without paying for SplitText, DrawSVG or Observer.
 * Call them at module scope of the wrapper that needs them, before the first render.
 */

let scrollTriggerReady = false

export function registerScrollTrigger() {
  if (scrollTriggerReady) return ScrollTrigger
  scrollTriggerReady = true
  gsap.registerPlugin(ScrollTrigger, useGSAP)
  // Lenis already smooths the input; a lag-smoothed ticker would make them disagree.
  gsap.ticker.lagSmoothing(0)
  attachScrollDriver({
    tick: (callback) => {
      gsap.ticker.add(callback)
      return () => {
        gsap.ticker.remove(callback)
      }
    },
    onScroll: () => {
      ScrollTrigger.update()
    },
  })
  // Fonts change line breaks and heights; measure again once they settle.
  void document.fonts.ready.then(() => {
    ScrollTrigger.refresh()
  })
  return ScrollTrigger
}

let splitTextReady = false

export function registerSplitText() {
  if (!splitTextReady) {
    splitTextReady = true
    gsap.registerPlugin(SplitText)
  }
  return SplitText
}

let drawSvgReady = false

export function registerDrawSVG() {
  if (!drawSvgReady) {
    drawSvgReady = true
    gsap.registerPlugin(DrawSVGPlugin)
  }
  return DrawSVGPlugin
}

let observerReady = false

export function registerObserver() {
  if (!observerReady) {
    observerReady = true
    gsap.registerPlugin(Observer)
  }
  return Observer
}

/** Measure scroll triggers again after a route commit. A no-op until ScrollTrigger is in use. */
export function refreshScrollTriggers() {
  if (scrollTriggerReady) ScrollTrigger.refresh()
}

/** What is alive in GSAP right now. Read by the dev-only leak probe (src/lib/probe.ts). */
export function inspectGsap() {
  const triggers = scrollTriggerReady ? ScrollTrigger.getAll() : []
  const ticker = gsap.ticker as unknown as { _listeners: unknown[] }
  return {
    triggers: triggers.length,
    orphaned: triggers.filter((trigger) => trigger.trigger && !trigger.trigger.isConnected).length,
    tickerListeners: ticker._listeners.length,
    tweens: gsap.globalTimeline.getChildren(true, true, false).length,
  }
}

export { gsap, useGSAP }
