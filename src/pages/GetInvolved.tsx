import { useSearchParams } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { InterestForm } from '@/components/sections/forms/InterestForm'
import { EmptyState } from '@/components/ui/EmptyState'
import { getGetInvolvedCopy } from '@/lib/content/pages'
import { getRoute } from '@/lib/content/routes'

/**
 * How to take part. The invitation and the form are real; open roles and election dates have no
 * data yet, so each is a designed empty state that says only what is true (nothing is listed). The
 * membership how-to is left out until someone confirms how a student joins.
 */
export default function GetInvolvedPage() {
  const copy = getGetInvolvedCopy()
  const [params] = useSearchParams()

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('get-involved').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>

      <Section surface="paper" aria-labelledby="why-title">
        <SectionHeader id="why-title" title={copy.why.title} />
        <Reveal>
          <p className="max-w-prose text-lead">{copy.why.body}</p>
        </Reveal>
      </Section>

      <Section surface="bone" aria-label="Roles and elections">
        <div className="grid gap-block md:grid-cols-2">
          <div>
            <SectionHeader title={copy.roles.title} />
            <EmptyState
              title={copy.roles.emptyTitle}
              description={copy.roles.emptyDescription}
              stampLabel={copy.roles.stampLabel}
              as="h3"
            />
          </div>
          <div>
            <SectionHeader title={copy.elections.title} />
            <EmptyState
              title={copy.elections.emptyTitle}
              description={copy.elections.emptyDescription}
              stampLabel={copy.elections.stampLabel}
              as="h3"
            />
          </div>
        </div>
      </Section>

      <Section surface="obsidian" id={copy.form.id} aria-labelledby="interest-title">
        <div className="grid gap-block lg:grid-cols-3">
          <SectionHeader
            id="interest-title"
            title={copy.form.title}
            lead={copy.form.lead}
            className="mb-0 self-start"
          />
          <div className="lg:col-span-2">
            <InterestForm initialInterest={params.get('interest') ?? ''} />
          </div>
        </div>
      </Section>
    </>
  )
}
