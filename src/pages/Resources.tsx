import { Section } from '@/components/layout/Section'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { ResourceList } from '@/components/sections/resources/ResourceList'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getResourcesCopy } from '@/lib/content/pages'
import { getResources } from '@/lib/content/resources'
import { getRoute } from '@/lib/content/routes'

/**
 * Downloads, calm and scannable: grouped by category, each file showing its type and size before
 * the tap (students pay for data). Light motion only. Empty until real files exist.
 */
export default function ResourcesPage() {
  const copy = getResourcesCopy()
  const items = getResources()

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('resources').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>
      <Section surface="paper" aria-label="Files">
        {items.length === 0 ? (
          <EmptyState
            {...getEmptyState('resources')}
            as="h2"
            action={
              <ButtonLink href="/contact" variant="secondary" arrow>
                Get in touch
              </ButtonLink>
            }
          />
        ) : (
          <ResourceList items={items} />
        )}
      </Section>
    </>
  )
}
