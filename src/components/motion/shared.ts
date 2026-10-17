import { createElement, type ReactNode, type Ref } from 'react'

/** Elements a motion wrapper may render as. Headings go through SplitHeading instead. */
export type BlockTag =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'header'
  | 'footer'
  | 'figure'
  | 'blockquote'
  | 'ul'
  | 'ol'
  | 'li'
  | 'p'
  | 'span'

/**
 * `will-change` only while a tween runs (PRD guardrail: never left standing on many elements).
 * Spread the result into the tween vars; it chains any callbacks already present.
 */
export function withWillChange(
  vars: gsap.TweenVars,
  targets: readonly Element[],
  properties = 'transform, opacity',
): gsap.TweenVars {
  const set = (value: string) => {
    for (const target of targets) {
      if (target instanceof HTMLElement || target instanceof SVGElement) {
        target.style.willChange = value
      }
    }
  }
  const { onStart, onComplete, onInterrupt } = vars
  return {
    ...vars,
    onStart: function (this: gsap.core.Tween) {
      set(properties)
      onStart?.call(this)
    },
    onComplete: function (this: gsap.core.Tween) {
      set('')
      onComplete?.call(this)
    },
    onInterrupt: function (this: gsap.core.Tween) {
      set('')
      onInterrupt?.call(this)
    },
  }
}

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p'

interface BlockProps {
  as: BlockTag | HeadingTag
  ref?: Ref<HTMLElement>
  className?: string
  children?: ReactNode
}

/** The element a wrapper renders, whatever tag the page asked for. */
export function Block({ as, ...props }: BlockProps) {
  return createElement(as, props)
}
