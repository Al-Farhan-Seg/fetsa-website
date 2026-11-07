/**
 * Copy for the core pages (Phase 7). Voice rules: direct, warm, short sentences, no exclamation
 * marks (PRD). Every factual line here is a DRAFT: it comes from PILLARS.md, which holds proposed
 * objectives, not verified activities. Keep it marked as a draft in PLAN.md until the chairman
 * confirms it. Nothing here states a number, a date or a name.
 */

export const homeCopy = {
  identity: {
    // DRAFT (Phase 7 decision 10): the real name and the proposed mission, in two sentences.
    statement:
      "FETSA is the students' association of the Faculty of Engineering and Technology. It aims to speak for its students, back their studies and ideas, and open doors to working life.",
  },
  pillars: {
    title: 'What FETSA does',
    lead: 'What the association aims to do for students, from having a voice to finding work.',
  },
  events: {
    upcomingTitle: 'Upcoming events',
    recentTitle: 'Recent events',
    upcomingLead: 'What is coming up on campus.',
    recentLead: 'Nothing is scheduled yet. Here is what has already happened.',
    action: 'All events',
  },
  leadership: {
    title: 'Who runs it',
    lead: 'The people leading FETSA this year.',
    action: 'Meet the cabinet',
  },
  gallery: {
    title: 'From the archive',
    lead: 'Frames from ICT Fest 2025.',
    action: 'See the gallery',
  },
  cta: {
    title: 'Be part of it.',
    lead: 'Join, volunteer or stand for office. It starts on one page.',
    action: 'Get involved',
  },
} as const

export const aboutCopy = {
  hero: {
    // The association's real name and university; no claim beyond them.
    statement:
      "The students' association of the Faculty of Engineering and Technology at Islamic University in Uganda.",
  },
  pillars: {
    title: 'What FETSA does',
    lead: 'The focus areas the association is working toward, in a little more detail.',
  },
  structure: {
    title: 'How it is organised',
    lead: 'A student-led association: a leadership team, representatives for each course and year, and supporting committees.',
    // Visible on the page: the structure is a proposal until the chairman confirms it.
    caption: 'Proposed structure. FETSA has not confirmed it yet.',
    tiers: [
      { id: 'executive', label: 'Executive', note: 'The leadership team.' },
      {
        id: 'representatives',
        label: 'Course and year representatives',
        note: 'Carry students\u2019 concerns and ideas upward.',
      },
      {
        id: 'committees',
        label: 'Supporting committees',
        note: 'Work on specific areas of the association.',
      },
    ],
  },
  relationship: {
    title: 'FETSA and the faculty',
    // DRAFT: the wording proposed in PILLARS.md, section 8.
    paragraphs: [
      'FETSA is a student-led platform that promotes communication, participation and cooperation between students and the Faculty of Engineering and Technology.',
      'The association seeks to represent student perspectives, support faculty-related initiatives and contribute to a positive academic environment.',
      'The faculty administration keeps responsibility for academic and institutional decisions. FETSA is a channel through which student concerns, ideas and contributions can be passed on constructively.',
    ],
  },
  direction: {
    title: 'Where it is heading',
    // DRAFT: the proposed vision, mission and core values in PILLARS.md, section 7, as written.
    visionLabel: 'Vision',
    vision:
      'To build a united, innovative and empowered community of engineering and technology students equipped to make meaningful contributions to society.',
    missionLabel: 'Mission',
    mission:
      'To represent and support students of the Faculty of Engineering and Technology by promoting academic excellence, innovation, professional development, collaboration and active student participation.',
    valuesLabel: 'Values',
    values: ['Integrity', 'Innovation', 'Excellence', 'Collaboration', 'Service', 'Inclusivity'],
  },
  links: {
    title: 'Keep going',
    items: [
      {
        id: 'leadership',
        title: 'Leadership',
        description: 'Who runs FETSA, year by year.',
        href: '/leadership',
      },
      {
        id: 'clubs',
        title: 'Clubs and committees',
        description: 'Where students group around an interest.',
        href: '/clubs',
      },
      {
        id: 'get-involved',
        title: 'Get involved',
        description: 'Join, volunteer or stand for office.',
        href: '/get-involved',
      },
    ],
  },
} as const

export const leadershipCopy = {
  hero: {
    lead: 'Who runs FETSA this year, and who ran it before.',
  },
  rail: { label: 'Cabinet years' },
  /** The ring round an officer's monogram tile when there is no portrait. */
  monogramRing: 'FETSA',
  detailsLabel: 'Details',
  contribute: { action: 'Get in touch', href: '/contact' },
} as const
