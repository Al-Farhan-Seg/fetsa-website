import { news } from '@/data/news'
import type { NewsItem } from '@/types/content'

import { getPhoto } from './photos'
import { assertUnique } from './validate'

assertUnique(
  'news slug',
  news.map((item) => item.slug),
)
for (const item of news) if (item.cover) getPhoto(item.cover)

const sorted: readonly NewsItem[] = [...news].sort((a, b) => b.date.localeCompare(a.date))

/** Data-access seam for news, newest first. */
export function getNews(): readonly NewsItem[] {
  return sorted
}

export function getNewsItem(slug: string): NewsItem | undefined {
  return sorted.find((item) => item.slug === slug)
}

/** The featured lead item: the newest. */
export function getLeadNews(): NewsItem | undefined {
  return sorted[0]
}
