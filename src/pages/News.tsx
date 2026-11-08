import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { NewsCard } from '@/components/sections/news/NewsCard'
import { NewsList } from '@/components/sections/news/NewsList'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EmptyState } from '@/components/ui/EmptyState'
import { getEmptyState } from '@/lib/content/emptyStates'
import { getLeadNews, getNews } from '@/lib/content/news'
import { getNewsCopy } from '@/lib/content/newsCopy'
import { getRoute } from '@/lib/content/routes'

/**
 * News and announcements. A featured lead (the newest post) and a reverse-chronological list. No
 * post has been written yet, so it ships as a designed empty state; the layout is proven with the
 * dev-only `?fixture=news`. These pages are read, not performed: standard reveals only.
 */
export default function NewsPage() {
  const copy = getNewsCopy()
  const all = getNews()
  const lead = getLeadNews()
  const rest = all.slice(1)

  return (
    <>
      <Section surface="rust" underHeader>
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {getRoute('news').title}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.hero.lead}</p>
      </Section>

      {lead ? (
        <>
          <Section surface="bone" aria-labelledby="news-latest">
            <SectionHeader id="news-latest" title={copy.latest} />
            <Reveal>
              <NewsCard item={lead} layout="row" />
            </Reveal>
          </Section>
          {rest.length > 0 && (
            <Section surface="paper" aria-labelledby="news-all">
              <SectionHeader id="news-all" title={copy.list.title} />
              <NewsList items={rest} />
            </Section>
          )}
        </>
      ) : (
        <Section surface="bone" aria-label={copy.list.title}>
          <EmptyState
            {...getEmptyState('news')}
            as="h2"
            action={
              <ButtonLink href="/events" variant="secondary">
                See events
              </ButtonLink>
            }
          />
        </Section>
      )}
    </>
  )
}
