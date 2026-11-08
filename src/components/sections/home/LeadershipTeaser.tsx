import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { OfficerCard } from '@/components/sections/leadership/OfficerCard'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getCurrentCabinetYear, getCurrentOfficers } from '@/lib/content/cabinets'
import { getHomeCopy } from '@/lib/content/pages'

/**
 * The current cabinet's first officers by rank, as a short card row. Omitted until there is a
 * cabinet in the data: no empty box, no invented names (Phase 7 decision 4).
 */
export function LeadershipTeaser() {
  const current = getCurrentCabinetYear()
  const officers = getCurrentOfficers(4)
  if (!current || officers.length === 0) return null
  const copy = getHomeCopy().leadership

  return (
    <Section surface="paper" aria-labelledby="leadership-title">
      <SectionHeader
        id="leadership-title"
        title={copy.title}
        lead={copy.lead}
        action={
          <ButtonLink href="/leadership" variant="secondary" arrow>
            {copy.action}
          </ButtonLink>
        }
      />
      <Reveal as="ul" stagger className="grid gap-block sm:grid-cols-2 lg:grid-cols-4">
        {officers.map((officer) => (
          <li key={officer.id}>
            <OfficerCard officer={officer} />
          </li>
        ))}
      </Reveal>
    </Section>
  )
}
