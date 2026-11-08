import { Card } from '@/components/ui/Card'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { Photo } from '@/components/ui/Photo'
import { Tag } from '@/components/ui/Tag'
import { getPhoto } from '@/lib/content/photos'
import { formatDate, yearOf } from '@/lib/utils/date'
import type { NewsItem } from '@/types/content'

interface NewsCardProps {
  item: NewsItem
  /** `row` puts the cover beside the text from md up: the featured lead. */
  layout?: 'stack' | 'row'
}

/** A post as a card: its cover or the seal's ring, the category, title, date and excerpt. */
export function NewsCard({ item, layout = 'stack' }: NewsCardProps) {
  const photo = item.cover ? getPhoto(item.cover) : undefined
  const sizes =
    layout === 'row'
      ? '(min-width: 768px) 40vw, 100vw'
      : '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'

  const media = photo ? (
    <Photo photo={photo} sizes={sizes} aspect="landscape" overlay="scrim" />
  ) : (
    <NoPhoto ringLabel={item.category} aspect="landscape">
      {String(yearOf(item.date))}
    </NoPhoto>
  )

  return (
    <Card
      as="h3"
      title={item.title}
      href={`/news/${item.slug}`}
      media={media}
      tags={<Tag>{item.category}</Tag>}
      meta={formatDate(item.date)}
      description={item.excerpt}
      layout={layout}
    />
  )
}
