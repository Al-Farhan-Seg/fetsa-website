import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'
import type { Surface } from '@/types/surface'

import { Container } from './Container'

type Rhythm = 'default' | 'tight' | 'none'
type Accent = 'ember' | 'rust' | 'bone'

interface SectionProps extends ComponentProps<'section'> {
  /** The surface this section paints; everything inside follows it. */
  surface?: Surface
  /** Vertical padding: the fluid section step, a tighter one, or none (for full-bleed media). */
  rhythm?: Rhythm
  /**
   * Colours `bg-section` and friends for this section's marks. Existing tokens only. Pair it with
   * a surface it contrasts with: ember on paper, bone or obsidian; rust on paper or bone; bone on
   * rust or obsidian. Without one, marks use the surface's spark.
   */
  accent?: Accent
  /** Set false when the children bring their own Container (full-bleed media). */
  contained?: boolean
}

const rhythms: Record<Rhythm, string> = {
  default: 'py-section',
  tight: 'py-section-tight',
  none: '',
}

const accents: Record<Accent, string> = {
  ember: 'section-accent-ember',
  rust: 'section-accent-rust',
  bone: 'section-accent-bone',
}

/** The unit pages are built from: one surface, one rhythm, one column. */
export function Section({
  surface = 'paper',
  rhythm = 'default',
  accent,
  contained = true,
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section
      data-surface={surface}
      className={cn(rhythms[rhythm], accent && accents[accent], className)}
      {...rest}
    >
      {contained ? <Container>{children}</Container> : children}
    </section>
  )
}
