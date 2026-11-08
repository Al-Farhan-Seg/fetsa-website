import { useParams } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { YearSwitch, YearSwitchItem } from '@/components/motion/YearSwitch'
import { OfficerCard } from '@/components/sections/leadership/OfficerCard'
import { YearRail } from '@/components/sections/leadership/YearRail'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  getCabinetYear,
  getCabinetYearNumbers,
  getCurrentCabinetYear,
  parseYearParam,
} from '@/lib/content/cabinets'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getRoute } from '@/lib/content/routes'
import { getLeadershipCopy } from '@/lib/content/pages'

/**
 * Serves /leadership (the newest year) and /leadership/:year. Changing year is a route change that
 * the shell does not wipe: the outgoing grid staggers out downward, the incoming one staggers in
 * with a spring, and the selected year's fill slides along the rail (PRD signature moment 6).
 * Years come from the data, so a new cabinet needs no change here. Under reduced motion the grid
 * crossfades over 0.2s and nothing travels.
 */
export default function LeadershipPage() {
  const { year: param } = useParams()
  const copy = getLeadershipCopy()

  const years = getCabinetYearNumbers()
  const selectedYear = param === undefined ? getCurrentCabinetYear()?.year : parseYearParam(param)
  const cabinet = selectedYear === undefined ? undefined : getCabinetYear(selectedYear)

  const contribute = (
    <ButtonLink href={copy.contribute.href} variant="secondary">
      {copy.contribute.action}
    </ButtonLink>
  )

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('leadership').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>
      <Section surface="paper" aria-label="Cabinet">
        {years.length === 0 ? (
          <EmptyState {...getEmptyState('cabinet')} as="h2" action={contribute} />
        ) : (
          <div className="flex flex-col gap-block">
            <YearRail years={years} selected={cabinet?.year} label={copy.rail.label} />
            <YearSwitch
              stateKey={cabinet ? cabinet.year : `none-${param ?? ''}`}
              className="flex flex-col gap-block"
            >
              {cabinet ? (
                <>
                  <h2 className="font-display text-h2">Cabinet {cabinet.year}</h2>
                  <ul className="grid gap-block sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {cabinet.officers.map((officer) => (
                      <YearSwitchItem key={officer.id}>
                        <OfficerCard officer={officer} expandable />
                      </YearSwitchItem>
                    ))}
                  </ul>
                </>
              ) : (
                <YearSwitchItem as="div">
                  <EmptyState {...getEmptyState('cabinetYear')} as="h2" action={contribute} />
                </YearSwitchItem>
              )}
            </YearSwitch>
          </div>
        )}
      </Section>
    </>
  )
}
