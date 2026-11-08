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

/**
 * Copy for the supporting pages (Phase 8). Same voice rules. Anything that states how FETSA works
 * (the Get Involved invitation, the photo removal process) is a DRAFT until the chairman confirms
 * it. Nothing here states a number, a date, a name, a venue or a time.
 */

export const eventsCopy = {
  hero: { lead: 'What is on at the faculty, and what has already happened.' },
  upcoming: { title: 'Upcoming' },
  archive: { title: 'Archive', lead: 'Past events, newest first.' },
  filters: {
    year: 'Year',
    category: 'Category',
    all: 'All',
    clear: 'Show all events',
  },
  detail: {
    back: 'All events',
    notFoundTitle: 'Event not found',
    notFoundLead: 'There is no event at this address. It may have moved or been mistyped.',
    about: 'About this event',
    noDetailsTitle: 'No write-up yet',
    noDetailsDescription: 'Nothing more has been recorded about this event.',
    photos: 'Photos',
    actions: 'Take it with you',
    addToCalendar: 'Add to calendar',
    downloadIcs: 'Download .ics file',
    googleCalendar: 'Google Calendar',
    share: 'Share',
    shareNative: 'Share this event',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    whatsapp: 'Send on WhatsApp',
    allDay: 'Calendar entries are all-day: no start time is listed for this event.',
  },
} as const

export const galleryCopy = {
  hero: {
    lead: 'Photos from FETSA events. Every photo here is cleared for the web. If you are in one and want it gone, say so.',
  },
  filters: { label: 'Show photos from', all: 'All' },
  /** Heading for frames that belong to no listed event. */
  yearHeading: 'Photos from',
  lightbox: {
    label: 'Photo viewer',
    close: 'Close',
    previous: 'Previous photo',
    next: 'Next photo',
    remove: 'Ask to remove this photo',
    viewLarger: 'View larger',
  },
} as const

export const resourcesCopy = {
  hero: { lead: 'Handbooks, past papers and forms. The file size is shown before you download.' },
  filters: { label: 'Category', all: 'All', search: 'Search files', searchHint: 'Search by title' },
  download: 'Download',
  updated: 'Updated',
} as const

export const clubsCopy = {
  hero: { lead: 'The clubs and committees under FETSA.' },
  filters: { label: 'Type', all: 'All' },
  /** Filter labels for the three kinds the PRD names; any other category shows as written. */
  categoryLabels: {
    club: 'Club',
    committee: 'Committee',
    society: 'Departmental society',
  } as Readonly<Record<string, string>>,
  detailsLabel: 'Details',
  contactLabel: 'Contact',
  startAClub: {
    title: 'Want to start a club?',
    lead: 'Tell us what it would be about and who is keen.',
    action: 'Start a club',
    href: '/get-involved?interest=start-a-club#interest',
  },
} as const

export const getInvolvedCopy = {
  hero: { lead: 'Join, volunteer, stand for office or start a club.' },
  why: {
    // DRAFT: an invitation, not a claim about how FETSA works.
    title: 'Why take part',
    body: 'FETSA is run by students, for students. It goes as far as the people who give it their time, whether that is an afternoon at an event or a seat on the cabinet.',
  },
  roles: {
    title: 'Open roles',
    emptyTitle: 'No roles are listed yet',
    emptyDescription: 'Tell us what you would like to do in the form below.',
    stampLabel: 'No roles listed',
  },
  elections: {
    title: 'Elections',
    emptyTitle: 'Election dates have not been announced',
    emptyDescription: 'They will be listed here when they are.',
    stampLabel: 'No dates yet',
  },
  form: {
    id: 'interest',
    title: 'Tell us what you are keen on',
    lead: 'A few details and we will reply.',
    submit: 'Send',
    notice: 'This goes to the people who run the FETSA inbox and is used only to reply to you.',
  },
} as const

export const contactCopy = {
  hero: { lead: 'Questions, corrections and requests. Write to us.' },
  form: {
    title: 'Send a message',
    lead: 'Say what you need and we will reply by email.',
    submit: 'Send message',
    notice: 'This goes to the people who run the FETSA inbox and is used only to reply to you.',
  },
  channels: { title: 'Find us', emailLabel: 'Email', socialsLabel: 'Online' },
  photos: {
    // DRAFT (decision 8): how a removal request works. It promises no response time.
    title: 'Photos and names',
    body: 'Photos on this site are shown with consent. If you are in one, or your name is listed, and you want it removed, tell us which photo or page. Use the form with the topic "Photo removal", or email us. We take it down and rebuild the site without it.',
    galleryLink: 'Each photo in the gallery also has a link that starts the request for you.',
  },
} as const

export const formStates = {
  sending: 'Sending',
  successTitle: 'Sent. Thank you.',
  successBody: 'We have your message and will reply by email.',
  again: 'Send another',
  errorTitle: 'That did not send',
  errorNetwork:
    'The connection dropped before it arrived. Your answers are still here. Check your connection and try again.',
  errorServer:
    'Something went wrong on our side. Your answers are still here. Try again in a moment.',
  errorInvalid: 'The form was not accepted. Check the highlighted fields and try again.',
  retry: 'Try again',
  closedTitle: 'This form is not open yet',
  closedBody: 'Messages cannot be sent from here yet. Write to us by email instead.',
  fixErrors: 'Check the highlighted fields.',
} as const

export const storyCopy = {
  hero: {
    // DRAFT: says only what is on record. The Faculty of Science had FOSA; the Faculty of
    // Engineering and Technology has FETSA.
    lead: 'The Faculty of Science had FOSA. The Faculty of Engineering and Technology has FETSA. Here is what we can say about the road between, and what we are still checking.',
  },
  timeline: { title: 'The story so far' },
  draftNote:
    'Dates and details are still being confirmed with FETSA. A beat marked Draft has not been confirmed yet.',
  contribute: {
    title: 'This story is still being written.',
    lead: 'If you were here for the rename, or you hold the records, tell us. A date, a document or a memory is enough to start.',
    action: 'Share what you know',
  },
} as const

export const newsCopy = {
  hero: { lead: 'Short updates from the association, newest first.' },
  latest: 'Latest',
  list: { title: 'All news' },
  filters: { category: 'Category', all: 'All', clear: 'Show all news' },
  article: {
    back: 'All news',
    by: 'By',
    share: 'Share',
    shareNative: 'Share this post',
    related: 'More news',
    notFoundTitle: 'Post not found',
    notFoundLead: 'There is no post at this address. It may have moved or been mistyped.',
  },
} as const

export const shopCopy = {
  hero: { lead: 'Merchandise from FETSA, when there is any.' },
  catalogue: {
    title: 'Catalogue',
    priceNote: 'Prices are in Ugandan shillings (UGX).',
    orderNote: 'Orders go through the contact form. There is no cart and no online payment.',
    order: 'Ask about this',
    forEvent: 'Made for',
    unavailable: 'Not available now',
  },
  notify: {
    title: 'Tell me when there is something',
    lead: 'Leave your email and we will write to you if merchandise is listed. We use it for nothing else.',
    submit: 'Tell me',
    notice:
      'This goes to the people who run the FETSA inbox and is used only to tell you about merchandise.',
    successTitle: 'Noted. Thank you.',
    successBody: 'We will write to you if merchandise is listed.',
  },
} as const
