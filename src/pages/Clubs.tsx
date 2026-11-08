import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { ClubsGrid } from '@/components/sections/clubs/ClubsGrid'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { getClubs } from '@/lib/content/clubs'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getClubsCopy } from '@/lib/content/pages'
import { getRoute } from '@/lib/content/routes'

/**
 * Clubs and committees: a card grid, a type filter once there is more than one type, details that
 * open in place, and a way to start a club. Empty until the real clubs are confirmed.
 */
export default function ClubsPage() {
  const copy = getClubsCopy()
  const clubs = getClubs()
  const start = (
    <ButtonLink href={copy.startAClub.href} variant="secondary" arrow>
      {copy.startAClub.action}
    </ButtonLink>
  )

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('clubs').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>
      <Section surface="paper" aria-label="Clubs and committees">
        {clubs.length === 0 ? (
          <EmptyState {...getEmptyState('clubs')} as="h2" action={start} />
        ) : (
          <ClubsGrid clubs={clubs} />
        )}
      </Section>
      {clubs.length > 0 && (
        <Section surface="bone" rhythm="tight" aria-labelledby="start-club-title">
          <SectionHeader
            id="start-club-title"
            title={copy.startAClub.title}
            lead={copy.startAClub.lead}
            action={start}
            className="mb-0"
          />
        </Section>
      )}
    </>
  )
}
