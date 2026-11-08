import { newsFixture } from '@/data/fixtures/news.fixture'
import { news as realNews } from '@/data/news'
import type { NewsItem } from '@/types/content'

import { fixtureOn } from './fixture'
import { getPhoto } from './photos'
import { assertUnique } from './validate'

// Dev only: `?fixture=news` swaps in synthetic posts (see fixture.ts). Literal false in production.
const news: readonly NewsItem[] = import.meta.env.DEV && fixtureOn('news') ? newsFixture : realNews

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

/** Up to `limit` other posts: the same category first, then the newest. Empty with one post. */
export function getRelatedNews(slug: string, limit = 3): readonly NewsItem[] {
  const current = sorted.find((item) => item.slug === slug)
  const others = sorted.filter((item) => item.slug !== slug)
  const same = others.filter((item) => item.category === current?.category)
  const rest = others.filter((item) => item.category !== current?.category)
  return [...same, ...rest].slice(0, limit)
}
