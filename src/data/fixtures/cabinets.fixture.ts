import type { CabinetYear } from '@/types/content'

/**
 * DEV ONLY, and synthetic: obviously fake names under years that cannot be real (2099, 2098), so
 * the Leadership year switch can be built and checked while the real cabinet records are waiting
 * for an officer's sign-off. It loads only on a dev server with `?fixture=cabinets` in the first
 * URL, and `import.meta.env.DEV` removes it from the production build (checked in verify:shell).
 * `officers.local` is never used. Not a record of anything.
 */
export const cabinetsFixture: readonly CabinetYear[] = [
  {
    year: 2099,
    officers: [
      {
        id: '2099-president',
        name: 'Sample President',
        role: 'President',
        rank: 1,
        year: 2099,
        course: 'Sample course',
        yearOfStudy: 'Year 3',
        bio: 'Sample biography for the fixture. It stands in for a real one.',
        email: 'sample@fetsa.example',
      },
      {
        id: '2099-vice',
        name: 'Sample Vice',
        role: 'Vice President',
        rank: 2,
        year: 2099,
        course: 'Sample course',
        yearOfStudy: 'Year 3',
      },
      {
        id: '2099-secretary',
        name: 'Sample Secretary',
        role: 'General Secretary',
        rank: 3,
        year: 2099,
        course: 'Sample course',
        yearOfStudy: 'Year 2',
        socials: [{ platform: 'Sample social', href: 'https://example.com/sample' }],
      },
      {
        id: '2099-treasurer',
        name: 'Sample Treasurer',
        role: 'Treasurer',
        rank: 4,
        year: 2099,
        course: 'Sample course',
        yearOfStudy: 'Year 2',
      },
      { id: '2099-welfare', name: 'Sample Welfare', role: 'Welfare Officer', rank: 5, year: 2099 },
      { id: '2099-events', name: 'Sample Events', role: 'Events Officer', rank: 6, year: 2099 },
    ],
  },
  {
    year: 2098,
    officers: [
      { id: '2098-president', name: 'Sample Earlier', role: 'President', rank: 1, year: 2098 },
      { id: '2098-vice', name: 'Sample Prior', role: 'Vice President', rank: 2, year: 2098 },
      {
        id: '2098-secretary',
        name: 'Sample Former',
        role: 'General Secretary',
        rank: 3,
        year: 2098,
      },
      { id: '2098-treasurer', name: 'Sample Past', role: 'Treasurer', rank: 4, year: 2098 },
    ],
  },
]
