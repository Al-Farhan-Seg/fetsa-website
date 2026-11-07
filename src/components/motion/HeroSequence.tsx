import { useRef } from 'react'

import sealUrl from '@/assets/logo/fetsa-seal.svg'
import { Stamp } from '@/components/ui/Stamp'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotionMode } from '@/hooks/useMotionMode'
import { easeInOut, easeOut } from '@/lib/easing'
import {
  gsap,
  registerDrawSVG,
  registerScrollTrigger,
  registerSplitText,
  useGSAP,
} from '@/lib/gsap'
import { dur, hero, scroll, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

import { withWillChange } from './shared'

registerScrollTrigger()
const SplitText = registerSplitText()
registerDrawSVG()

/** Where the bulb sits in the seal's box, and the radius of its window (fractions; see hero.css). */
const BULB = { x: 0.4993, y: 0.4336, windowRadius: 0.1516 } as const

interface HeroSequenceProps {
  /** The short name, set as display type. */
  name: string
  /** The association's full name, the second line of the h1. */
  fullName: string
  /** The words that run round the turning ring. */
  ring: string
  /** The scroll cue's label. */
  cue: string
}

/**
 * The Home hero: the seal sequence (PRD signature moment 1) and the turning ring (moment 2).
 *
 * Content is visible by default; the start states are applied before the first paint.
 * Load: the ring's hairlines draw, the seal comes up inside them, the headline rises by line and
 * the lamp comes on.
 * Scroll, desktop: the hero sticks for 1.5 screens; the seal slides to the centre and grows about its bulb while the
 * ring turns and the headline leaves; the bulb's window then outgrows the
 * screen. The hero is paper and so is the next section, so the hand-off has no seam.
 * Scroll, phone: no pin (PRD: mobile drops pinning); the seal grows and fades as the hero leaves.
 * Reduced motion: nothing moves; the composed hero fades in once over 0.2s.
 * Every layer is animated by one library only: GSAP, transform and opacity.
 */
export function HeroSequence({ name, fullName, ring, cue }: HeroSequenceProps) {
  const mode = useMotionMode()
  const wide = useMediaQuery('(min-width: 1024px)')
  // The long track the hero sticks in: desktop with motion only (reduced motion does not pin).
  const tall = wide && mode === 'full'
  const track = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const ringScene = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const seal = useRef<HTMLImageElement>(null)
  const lamp = useRef<HTMLSpanElement>(null)
  const ringTurn = useRef<HTMLDivElement>(null)
  const ringIdle = useRef<HTMLDivElement>(null)
  const ringBox = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const cueRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const trackEl = track.current
      const section = root.current
      const sceneEl = scene.current
      const ringSceneEl = ringScene.current
      const stageEl = stage.current
      const introEl = intro.current
      const sealEl = seal.current
      const lampEl = lamp.current
      const turnEl = ringTurn.current
      const idleEl = ringIdle.current
      const boxEl = ringBox.current
      const headingEl = heading.current
      const copyEl = copy.current
      const cueEl = cueRef.current
      if (
        !trackEl ||
        !section ||
        !sceneEl ||
        !ringSceneEl ||
        !stageEl ||
        !introEl ||
        !sealEl ||
        !lampEl ||
        !turnEl ||
        !idleEl ||
        !boxEl ||
        !headingEl ||
        !copyEl ||
        !cueEl
      ) {
        return
      }

      if (mode === 'reduced') {
        gsap.from(section, { opacity: 0, duration: dur.fade, ease: 'none', clearProps: 'opacity' })
        return
      }

      // Load beat: time-based, plays once.
      const circles = boxEl.querySelectorAll('circle')
      const split = SplitText.create(headingEl, {
        type: 'lines',
        mask: 'lines',
        aria: 'auto',
        linesClass: 'split-line',
      })
      const load = gsap.timeline({ defaults: { ease: easeOut } })
      load
        .from(circles, { drawSVG: '0%', duration: dur.epic, stagger: stagger.base }, 0)
        .from(boxEl.querySelector('text'), { opacity: 0, duration: dur.slow }, dur.quick)
        .from(
          introEl,
          withWillChange(
            {
              opacity: 0,
              scale: hero.introScale,
              duration: dur.slow,
              clearProps: 'opacity,transform',
            },
            [introEl],
          ),
          dur.quick,
        )
        .from(
          split.lines,
          { yPercent: 110, duration: dur.slow, stagger: stagger.base, clearProps: 'transform' },
          dur.quick,
        )
        .from(lampEl, { opacity: 0, duration: dur.base, ease: 'none' }, dur.epic - dur.quick)
        .from(cueEl, { opacity: 0, duration: dur.base }, dur.epic - dur.quick)

      // The ring turns slowly on its own, faster with scroll velocity (moment 2). One transform on
      // one element per frame, and only while the hero is on screen.
      let visible = true
      let angle = 0
      let boost = 0
      const follow: { trigger?: { getVelocity: () => number } } = {}
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true
        // One persistent layer for the turning ring while it is on screen, so each frame moves a
        // texture instead of repainting the lettering.
        idleEl.style.willChange = visible ? 'transform' : ''
      })
      observer.observe(section)
      const spin = (_time: number, deltaMs: number) => {
        if (!visible) return
        const speed = follow.trigger ? Math.abs(follow.trigger.getVelocity()) : 0
        const lift = Math.min(speed / scroll.boostVelocity, 1)
        boost += (lift - boost) * 0.1
        angle += ((hero.idleTurn + hero.spin * boost) * deltaMs) / 1000
        gsap.set(idleEl, { rotation: angle })
      }
      gsap.ticker.add(spin)

      // Scroll beat. Measured from layout (offsets ignore transforms), re-measured on refresh.
      const place = () => {
        const w = section.clientWidth
        const h = section.clientHeight
        // The stage itself never moves (only the scene inside it), so its rect is its layout box.
        const box = stageEl.getBoundingClientRect()
        const frame = section.getBoundingClientRect()
        const bulbX = box.left - frame.left + box.width * BULB.x
        const bulbY = box.top - frame.top + box.height * BULB.y
        const windowPx = stageEl.offsetWidth * BULB.windowRadius
        return { dx: w / 2 - bulbX, dy: h / 2 - bulbY, reach: Math.hypot(w / 2, h / 2) / windowPx }
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          // On desktop the track is taller than the screen and the hero sticks inside it (CSS
          // sticky, not a ScrollTrigger pin: no spacer to build and none to re-measure on refresh).
          trigger: trackEl,
          start: 'top top',
          end: wide ? 'bottom bottom' : 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      follow.trigger = tl.scrollTrigger

      if (tall) {
        const slide = { x: () => place().dx, y: () => place().dy, duration: 0.5, ease: easeInOut }
        tl.fromTo(sceneEl, { x: 0, y: 0 }, slide, 0)
          .fromTo(ringSceneEl, { x: 0, y: 0 }, slide, 0)
          .fromTo(
            sceneEl,
            { scale: 1 },
            { scale: hero.holdScale, duration: 0.35, ease: easeInOut },
            0,
          )
          .to(sceneEl, { scale: () => place().reach, duration: 0.65, ease: easeInOut }, 0.35)
          .fromTo(
            ringSceneEl,
            { scale: 1 },
            { scale: hero.ringScale, duration: 0.35, ease: easeInOut },
            0,
          )
          .to(turnEl, { rotation: hero.rotate, duration: 1 }, 0)
          .to(copyEl, { opacity: 0, y: -hero.lift, duration: 0.2 }, 0)
          .to(cueEl, { opacity: 0, duration: 0.1 }, 0)
          .to(ringSceneEl, { opacity: 0, duration: 0.25 }, 0.1)
          .to(sceneEl, { opacity: 0, duration: 0.3 }, 0.7)
      } else {
        tl.fromTo(
          sceneEl,
          { scale: 1 },
          { scale: hero.phoneScale, duration: 1, ease: easeInOut },
          0,
        )
          .fromTo(
            ringSceneEl,
            { scale: 1 },
            { scale: hero.phoneScale, duration: 1, ease: easeInOut },
            0,
          )
          .to(turnEl, { rotation: hero.rotate, duration: 1 }, 0)
          .to(sealEl, { opacity: 0.15, duration: 0.6 }, 0.4)
          .to(cueEl, { opacity: 0, duration: 0.2 }, 0)
      }

      return () => {
        gsap.ticker.remove(spin)
        observer.disconnect()
        idleEl.style.willChange = ''
        split.revert()
      }
    },
    { scope: track, dependencies: [mode, wide], revertOnUpdate: true },
  )

  return (
    <div
      ref={track}
      style={tall ? { height: `${String((1 + hero.pinLength) * 100)}svh` } : undefined}
    >
      <section
        ref={root}
        data-surface="paper"
        aria-labelledby="hero-title"
        className={cn(
          'relative grid h-svh hero-grid overflow-hidden bg-surface pt-header text-fg lg:grid-cols-12 lg:grid-rows-1',
          tall && 'sticky top-0',
        )}
      >
        <div className="relative row-start-1 grid place-items-center lg:col-span-6 lg:col-start-7">
          <div ref={stage} className="hero-stage">
            <div ref={ringScene} className="absolute inset-0 hero-origin">
              <div ref={ringBox} className="hero-ring">
                <div ref={ringTurn} className="size-full">
                  <div ref={ringIdle} className="size-full">
                    <Stamp label={ring} className="size-full text-accent" />
                  </div>
                </div>
              </div>
            </div>
            <div ref={scene} className="absolute inset-0 hero-origin">
              <div ref={intro} className="absolute inset-0">
                <span ref={lamp} aria-hidden className="hero-lamp rounded-pill bg-spark" />
                <img
                  ref={seal}
                  src={sealUrl}
                  alt=""
                  width={457}
                  height={465}
                  className="absolute inset-0 size-full"
                />
              </div>
            </div>
          </div>
        </div>
        <div
          ref={copy}
          className="relative row-start-2 px-gutter pb-24 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-center lg:pb-0"
        >
          <h1 ref={heading} id="hero-title" className="font-display text-accent">
            <span className="block text-display">{name}</span>{' '}
            <span className="mt-3 block hero-name text-h3 leading-tight text-fg">{fullName}</span>
          </h1>
        </div>
        <div
          ref={cueRef}
          aria-hidden
          className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 font-mono text-label text-muted"
        >
          <span>{cue}</span>
          <span className="block h-8 w-px bg-line" />
        </div>
      </section>
    </div>
  )
}
