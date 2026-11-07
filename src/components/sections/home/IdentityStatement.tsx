import { Section } from '@/components/layout/Section'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { getHomeCopy } from '@/lib/content/pages'

/**
 * What FETSA is, in two sentences, set large and revealed line by line from behind a mask. It is
 * paper like the hero it follows, so the hero's hand-off has no seam.
 */
export function IdentityStatement() {
  return (
    <Section surface="paper">
      <SplitHeading as="p" className="max-w-5xl font-display text-h1 text-balance">
        {getHomeCopy().identity.statement}
      </SplitHeading>
    </Section>
  )
}
