import type { Club } from '@/types/content'

/** DEV ONLY, synthetic: clubs that do not exist. Loads only with `?fixture=clubs` on a dev server. */
export const clubsFixture: readonly Club[] = [
  {
    id: 'sample-coders',
    name: 'Sample Coders Club (fixture)',
    category: 'club',
    purpose: 'A stand-in club that meets to write code together.',
    contact: 'sample@fetsa.example',
  },
  {
    id: 'sample-media',
    name: 'Sample Media Committee (fixture)',
    category: 'committee',
    purpose: 'A stand-in committee that looks after photos and posts.',
  },
  {
    id: 'sample-society',
    name: 'Sample Departmental Society (fixture)',
    category: 'society',
    purpose: 'A stand-in society for one department.',
    contact: 'sample@fetsa.example',
    socials: [{ platform: 'Instagram', href: 'https://example.com/sample' }],
  },
  {
    id: 'sample-robotics',
    name: 'Sample Robotics Club (fixture)',
    category: 'club',
    purpose: 'A stand-in club that builds small machines.',
  },
]
