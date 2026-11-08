import type { NewsItem } from '@/types/content'

const body = (topic: string) =>
  [
    `This is a sample post about ${topic}. It exists only to show the layout while FETSA has no news of its own.`,
    'A second paragraph, so the reading measure and the spacing between paragraphs can be judged. Nothing in this fixture is a real announcement.',
    'A third paragraph closes the post. It is long enough to wrap over a few lines on a phone and to show how the article column reads at its full width on a desktop screen.',
  ].join('\n\n')

/**
 * DEV ONLY, synthetic: posts that were never written. Four posts in two categories, so the lead
 * item, the filter, the article and the related list can all be seen. Loads only with
 * `?fixture=news` on a dev server.
 */
export const newsFixture: readonly NewsItem[] = [
  {
    slug: 'sample-post-one',
    title: 'Sample post one (fixture)',
    date: '2099-03-14',
    author: 'Sample author',
    category: 'Announcements',
    excerpt: 'A sample announcement that shows the featured lead layout.',
    body: body('an announcement'),
  },
  {
    slug: 'sample-post-two',
    title: 'Sample post two (fixture)',
    date: '2099-02-20',
    category: 'Academics',
    excerpt: 'A sample update with no author line.',
    body: body('academics'),
  },
  {
    slug: 'sample-post-three',
    title: 'Sample post three (fixture)',
    date: '2099-01-30',
    author: 'Sample author',
    category: 'Announcements',
    excerpt: 'Another sample announcement for the related list.',
    body: body('a second announcement'),
  },
  {
    slug: 'sample-post-four',
    title: 'Sample post four (fixture)',
    date: '2098-12-05',
    category: 'Academics',
    excerpt: 'An older sample post, so the list has a tail.',
    body: body('an older update'),
  },
]
