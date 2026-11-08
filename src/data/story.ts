import type { StoryBeat } from '@/types/content'

/**
 * The Our Story timeline. Every beat is a DRAFT built only from what Al-Farhan confirmed on
 * 2026-10-17 (PRODUCT.md): the faculty was the Faculty of Science with FOSA, then became the
 * Faculty of Engineering and Technology with FETSA; the seal's parts; ICT Fest 2025. No date,
 * cause or meaning is guessed: a beat says what is missing. Replace a marker with a real date and
 * set `confirmed` when the chairman confirms it. Nothing here needs code.
 */
export const storyBeats: readonly StoryBeat[] = [
  {
    id: 'faculty-of-science',
    marker: 'Date to confirm',
    title: 'The Faculty of Science',
    body: 'The faculty was the Faculty of Science. Its students had an association of their own, FOSA.',
    confirmed: false,
  },
  {
    id: 'rename',
    marker: 'Date to confirm',
    title: 'A new name',
    body: 'The faculty became the Faculty of Engineering and Technology, and its students’ association became FETSA.',
    open: 'What led to the change is not written down here yet.',
    confirmed: false,
  },
  {
    id: 'seal',
    marker: 'Date to confirm',
    title: 'The seal',
    body: 'FETSA’s mark is a gear ring around a lightbulb whose filament is the USB symbol, with a ribbon.',
    open: 'What each part stands for is being confirmed.',
    visual: 'seal',
    confirmed: false,
  },
  {
    id: 'ict-fest-2025',
    year: 2025,
    marker: '12 April 2025',
    title: 'ICT Fest 2025',
    body: 'These frames are from ICT Fest 2025. The yellow and green behind the people is the old FOSSA branding.',
    visual: 'photos',
    photos: [
      'ict-fest-2025-group-wide',
      'ict-fest-2025-group-wide-2',
      'ict-fest-2025-group-at-banner',
      'ict-fest-2025-banner-and-balloons-pair',
      'ict-fest-2025-banner-and-balloons-pair-2',
    ],
    confirmed: true,
  },
]
