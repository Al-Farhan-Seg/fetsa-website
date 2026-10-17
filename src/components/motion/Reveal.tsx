import { useRef, type ReactNode } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { easeOut } from '@/lib/easing'
import { gsap, registerScrollTrigger, useGSAP } from '@/lib/gsap'
import { distance, dur, reveal, stagger as staggers } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

import { Block, withWillChange, type BlockTag } from './shared'

registerScrollTrigger()

type RevealVariant = 'rise' | 'fade' | 'mask' | 'scale'

interface RevealProps {
  as?: BlockTag
  /**
   * rise: travels `distance.rise` and fades in. fade: opacity only. mask: the block rises from
   * behind an invisible edge. scale: a photo settles from slightly enlarged inside its frame.
   * Everything moves by `transform` or `opacity` only.
   */
  variant?: RevealVariant
  /** Reveal the direct children one after another (rise and fade only). */
  stagger?: boolean
  /** Seconds. The one escape hatch; prefer leaving it out. */
  delay?: number
  /** ScrollTrigger start. Defaults to the top of the element reaching 85% of the viewport. */
  start?: string
  /** Play once (default), or reverse when the element scrolls back out. */
  once?: boolean
  className?: string
  children: ReactNode
}

/**
 * Scroll-triggered entrance. Content is visible by default: GSAP sets the hidden start state
 * itself, so nothing depends on a script to appear. Under reduced motion it is a 0.2s fade with
 * no travel. A child receiving keyboard focus completes the reveal at once.
 */
export function Reveal({
  as = 'div',
  variant = 'rise',
  stagger = false,
  delay = 0,
  start = 'top 85%',
  once = true,
  className,
  children,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const mode = useMotionMode()
  const wrapped = variant === 'mask' || variant === 'scale'

  useGSAP(
    () => {
      const root = ref.current
      if (!root) return
      const inner = root.querySelector<HTMLElement>(':scope > [data-reveal-inner]')
      const targets: Element[] =
        wrapped && inner ? [inner] : stagger ? Array.from(root.children) : [root]
      if (targets.length === 0) return

      const reduced = mode === 'reduced'
      let from: gsap.TweenVars
      if (reduced) {
        from = { opacity: 0, duration: dur.fade, ease: 'none' }
      } else if (variant === 'fade') {
        from = { opacity: 0, duration: dur.base, ease: easeOut }
      } else if (variant === 'mask') {
        from = { yPercent: 100, duration: dur.base, ease: easeOut }
      } else if (variant === 'scale') {
        from = { scale: reveal.scale, duration: dur.slow, ease: easeOut }
      } else {
        from = { y: distance.rise, opacity: 0, duration: dur.base, ease: easeOut }
      }

      const tween = gsap.from(
        targets,
        withWillChange(
          {
            ...from,
            stagger: stagger && !wrapped && !reduced ? staggers.base : 0,
            delay: reduced ? 0 : delay,
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: root,
              start,
              toggleActions: once ? 'play none none none' : 'play none none reverse',
            },
          },
          targets,
        ),
      )

      // Keyboard users must never land on content that has not appeared yet.
      const complete = () => {
        tween.progress(1)
      }
      root.addEventListener('focusin', complete)
      return () => {
        root.removeEventListener('focusin', complete)
      }
    },
    {
      scope: ref,
      dependencies: [mode, variant, stagger, delay, start, once, wrapped],
      revertOnUpdate: true,
    },
  )

  return (
    <Block as={as} ref={ref} className={cn(wrapped && 'overflow-hidden', className)}>
      {wrapped ? <div data-reveal-inner="">{children}</div> : children}
    </Block>
  )
}
