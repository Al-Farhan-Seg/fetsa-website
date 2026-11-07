import { useRef } from 'react'

import { useMotionMode } from '@/hooks/useMotionMode'
import { easeOut } from '@/lib/easing'
import { gsap, registerScrollTrigger, registerSplitText, useGSAP } from '@/lib/gsap'
import { distance, dur, stagger } from '@/lib/motion'
import { cn } from '@/lib/utils/cn'

import { Block, withWillChange, type HeadingTag } from './shared'

registerScrollTrigger()
const SplitText = registerSplitText()

interface SplitHeadingProps {
  /** The document level. Required: the visual size and the heading level are separate choices. */
  as: HeadingTag
  /** Text only. A string keeps the accessible name intact. */
  children: string
  /** Lines rise as a block; words and characters use the tight stagger (characters: hero only). */
  by?: 'lines' | 'words' | 'chars'
  /** `scroll` plays when the heading enters the viewport; `mount` plays as soon as it is split. */
  on?: 'scroll' | 'mount'
  /** Each piece rises from behind an invisible edge (default) instead of fading up. */
  mask?: boolean
  className?: string
}

/**
 * A heading whose lines, words or characters rise into place. SplitText re-splits after fonts
 * load and on resize, so it never animates against a stale line break. The parent carries an
 * aria-label and the pieces are hidden from assistive tech. Under reduced motion it is not split
 * at all: the whole heading fades over 0.2s.
 */
export function SplitHeading({
  as,
  children,
  by = 'lines',
  on = 'scroll',
  mask = true,
  className,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null)
  const mode = useMotionMode()

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const scrollTrigger =
        on === 'scroll'
          ? { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
          : undefined

      if (mode === 'reduced') {
        gsap.from(el, {
          opacity: 0,
          duration: dur.fade,
          ease: 'none',
          clearProps: 'opacity',
          scrollTrigger,
        })
        return
      }

      const split = SplitText.create(el, {
        type: by,
        mask: mask ? by : undefined,
        autoSplit: true,
        // A heading gets an aria-label and hidden pieces; a paragraph may not carry an aria-label
        // (axe: aria-prohibited-attr), so its pieces are left as text.
        aria: as === 'p' ? 'none' : 'auto',
        linesClass: 'split-line',
        wordsClass: 'split-word',
        charsClass: 'split-char',
        // The returned tween is how SplitText reverts and replays the animation on a re-split;
        // a tween is thenable, which is what the rule objects to.
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        onSplit: (self) => {
          const pieces = self[by]
          return gsap.from(
            pieces,
            withWillChange(
              {
                ...(mask ? { yPercent: 110 } : { y: distance.rise, opacity: 0 }),
                duration: by === 'lines' ? dur.slow : dur.base,
                ease: easeOut,
                stagger: by === 'lines' ? stagger.base : stagger.tight,
                clearProps: 'transform,opacity',
                scrollTrigger,
              },
              pieces,
            ),
          )
        },
      })
      return () => {
        split.revert()
      }
    },
    { scope: ref, dependencies: [mode, by, on, mask, as], revertOnUpdate: true },
  )

  return (
    <Block as={as} ref={ref} className={cn(className)}>
      {children}
    </Block>
  )
}
