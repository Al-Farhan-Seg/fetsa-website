import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'

import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Reveal } from '@/components/motion/Reveal'
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { SplitHeading } from '@/components/motion/SplitHeading'
import { NewsCard } from '@/components/sections/news/NewsCard'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Photo } from '@/components/ui/Photo'
import { Tag } from '@/components/ui/Tag'
import { TextLink } from '@/components/ui/TextLink'
import { getNewsItem, getRelatedNews } from '@/lib/content/news'
import { getNewsCopy } from '@/lib/content/newsCopy'
import { getPhoto } from '@/lib/content/photos'
import { formatDate } from '@/lib/utils/date'

// Sharing is at the foot of the post, so it loads after the page.
const ShareActions = lazy(() =>
  import('@/components/ui/ShareActions').then((m) => ({ default: m.ShareActions })),
)

/**
 * One post: a readable column (about 70 characters wide), the date and, when there is one, the
 * author, the cover, the share actions and related posts. A scroll progress line runs along the
 * top. No post has been written yet, so every address shows the designed "not found" with the way
 * back; the layout is proven with the dev-only `?fixture=news`.
 */
export default function NewsArticlePage() {
  const { slug } = useParams()
  const copy = getNewsCopy().article
  const item = slug === undefined ? undefined : getNewsItem(slug)

  if (!item) {
    return (
      <Section surface="rust" underHeader className="min-h-dvh">
        <SplitHeading as="h1" on="mount" className="font-display text-display text-balance">
          {copy.notFoundTitle}
        </SplitHeading>
        <p className="mt-6 max-w-prose text-lead">{copy.notFoundLead}</p>
        <div className="mt-block">
          <ButtonLink href="/news" variant="secondary" arrow>
            {copy.back}
          </ButtonLink>
        </div>
      </Section>
    )
  }

  const paragraphs = item.body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim() !== '')
  const cover = item.cover ? getPhoto(item.cover) : undefined
  const related = getRelatedNews(item.slug)

  return (
    <>
      <ScrollProgress />
      <Section surface="rust" underHeader>
        <TextLink href="/news" className="mb-8 inline-flex">
          {copy.back}
        </TextLink>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Tag>{item.category}</Tag>
            <span className="font-mono text-label">{formatDate(item.date)}</span>
            {item.author && (
              <span className="font-mono text-label">
                {copy.by} {item.author}
              </span>
            )}
          </div>
          <SplitHeading as="h1" on="mount" className="font-display text-h1 text-balance">
            {item.title}
          </SplitHeading>
        </div>
      </Section>

      <Section surface="paper" aria-label={item.title}>
        {cover && (
          <Reveal variant="scale" className="mb-block rounded-md">
            <Photo
              photo={cover}
              sizes="(min-width: 1280px) 1200px, 100vw"
              aspect="landscape"
              priority
            />
          </Reveal>
        )}
        <article className="mx-auto flex max-w-prose flex-col gap-6">
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-lead">
              {paragraph}
            </p>
          ))}
          <div className="mt-6 border-t border-line pt-8">
            <Suspense fallback={<div className="min-h-24" />}>
              <ShareActions title={item.title} nativeLabel={copy.shareNative} headingAs="h2" />
            </Suspense>
          </div>
        </article>
      </Section>

      {related.length > 0 && (
        <Section surface="bone" aria-labelledby="news-related">
          <SectionHeader id="news-related" title={copy.related} />
          <Reveal as="ul" stagger className="grid gap-block md:grid-cols-2 lg:grid-cols-3">
            {related.map((post) => (
              <li key={post.slug}>
                <NewsCard item={post} />
              </li>
            ))}
          </Reveal>
        </Section>
      )}
    </>
  )
}
