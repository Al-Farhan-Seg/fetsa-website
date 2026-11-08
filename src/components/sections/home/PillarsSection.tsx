import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { PillarSequence } from '@/components/motion/PillarSequence'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getHomeCopy } from '@/lib/content/pages'
import { getPillars } from '@/lib/content/pillars'

/** "What FETSA does": the pillars as a horizontal sequence (desktop), a carousel (phone) or a grid. DRAFT copy. */
export function PillarsSection() {
  const copy = getHomeCopy().pillars
  const pillars = getPillars()
  const header = (
    <SectionHeader id="pillars-title" title={copy.title} lead={copy.lead} className="mb-block" />
  )

  if (pillars.length === 0) {
    return (
      <Section surface="obsidian" aria-labelledby="pillars-title">
        {header}
        <EmptyState {...getEmptyState('pillars')} />
      </Section>
    )
  }
  return <PillarSequence pillars={pillars} header={header} labelledBy="pillars-title" />
}
