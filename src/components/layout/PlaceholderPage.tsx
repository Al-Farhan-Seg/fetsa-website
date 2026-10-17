import { useParams } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import type { RouteId } from '@/data/routes'
import { getRoute } from '@/lib/content/routes'
import { getScaffoldCopy } from '@/lib/content/scaffold'

interface PlaceholderPageProps {
  routeId: RouteId
}

/**
 * Stand-in for every route until its real page lands (Phase 7 onwards). The shell supplies the
 * header, footer and <main>; this is only the page's own content.
 */
export function PlaceholderPage({ routeId }: PlaceholderPageProps) {
  const route = getRoute(routeId)
  const copy = getScaffoldCopy()
  // The catch-all route reports the unmatched URL as a parameter named "*"; that is not worth showing.
  const params = Object.entries(useParams()).filter(([key]) => key !== '*')

  return (
    <Section
      surface="obsidian"
      underHeader
      className="min-h-dvh bg-linear-to-b from-rust-900 via-obsidian via-45% to-obsidian"
    >
      <SplitHeading
        as="h1"
        on="mount"
        className="font-display text-display text-balance wrap-break-word"
      >
        {route.title}
      </SplitHeading>
      <Reveal className="mt-6">
        <p className="max-w-prose text-lead text-muted">{copy.building}</p>
      </Reveal>
      {params.length > 0 && (
        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-small text-muted">
          {params.map(([key, value]) => (
            <div key={key} className="flex gap-2">
              <dt>{key}</dt>
              <dd className="text-accent">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  )
}
