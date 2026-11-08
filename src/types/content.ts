/** The PRD's core content types ("Content Model & Data Layer"). Records live in src/data; pages read them through src/lib/content. */

/** A raster image that is not part of the photo manifest (a portrait, a logo, a product shot). */
export interface ImageRef {
  src: string
  width: number
  height: number
  /** Describes only what is visible. Required: a missing `alt` is a type error, not a shipped gap. */
  alt: string
}

/** The `slug` of an entry in src/assets/images/photos/manifest.json. It carries width, height and alt by construction. */
export type PhotoSlug = string

export interface SocialLink {
  /** The platform as people say it, for example "Instagram". */
  platform: string
  href: string
}

/** One officer of one cabinet year. */
export interface Officer {
  /** Stable and unique across all years, for example `2026-president`. Never regenerated from the name. */
  id: string
  name: string
  role: string
  /** Drives cabinet ordering, lowest first. Array order is never relied upon. */
  rank: number
  /** Free text shown on the card. There is no course entity. */
  course?: string
  yearOfStudy?: string
  /** The cabinet year this officer served in. Must equal the parent `CabinetYear.year`. */
  year: number
  bio?: string
  /** Absent: the card falls back to a monogram tile. */
  photo?: ImageRef
  socials?: readonly SocialLink[]
  email?: string
}

/** Adding a cabinet year is appending one of these to src/data/cabinets.ts and nothing else. */
export interface CabinetYear {
  year: number
  theme?: string
  officers: readonly Officer[]
}

export interface Pillar {
  id: string
  title: string
  summary: string
  /** A token name from the section accent set, never a raw hex. Omitted until Phase 7 fixes the set. */
  accent?: string
  icon?: string
  body?: string
}

/** The stored record. `status` is not stored: it is derived from the date at runtime (see EventView). */
export interface EventItem {
  /** Stable. A renamed title must not break a shared URL. */
  slug: string
  title: string
  /** ISO date, `YYYY-MM-DD`. */
  date: string
  endDate?: string
  /** Optional until confirmed; the UI omits the line rather than guess. */
  venue?: string
  /** A label shown as it is and used as the filter key, for example `flagship`. */
  category: string
  /** Optional until confirmed. */
  summary?: string
  /** Paragraphs separated by a blank line. */
  body?: string
  cover?: PhotoSlug
  gallery?: readonly PhotoSlug[]
}

export type EventStatus = 'upcoming' | 'ongoing' | 'past'

export interface EventView extends EventItem {
  status: EventStatus
}

export interface NewsItem {
  slug: string
  title: string
  date: string
  author?: string
  category: string
  excerpt: string
  /** Paragraphs separated by a blank line. */
  body: string
  cover?: PhotoSlug
}

export interface Club {
  id: string
  name: string
  category: string
  purpose: string
  logo?: ImageRef
  contact?: string
  socials?: readonly SocialLink[]
}

export interface ResourceItem {
  id: string
  title: string
  category: string
  /** For example `PDF`. */
  fileType: string
  /** Shown before the download: students are on metered data. */
  fileSizeKB: number
  url: string
  /** ISO date. */
  updatedAt: string
}

/** A gallery frame. The photo's dimensions and alt come from the manifest. */
export interface GalleryItem {
  id: string
  photo: PhotoSlug
  eventSlug?: string
  year: number
  caption?: string
}

export interface Product {
  id: string
  name: string
  priceUGX: number
  images: readonly ImageRef[]
  variants?: readonly string[]
  eventSlug?: string
  available: boolean
}

/** Copy for a designed "nothing here yet" state. The page supplies the action. */
export interface EmptyStateCopy {
  title: string
  description: string
  stampLabel: string
}

/** One beat of the Our Story timeline. Add a confirmed date by editing the beat, nothing else. */
export interface StoryBeat {
  id: string
  /** A year when one is confirmed. It also drives the year count-up. */
  year?: number
  /** What the marker says: the date, or what is still missing ("Date to confirm"). */
  marker: string
  title: string
  body: string
  /** A line that says what is not known yet. */
  open?: string
  /** What sits beside the text: the seal's mark, or archive photographs. */
  visual?: 'seal' | 'photos'
  /** Slugs from `archive.json`, for `visual: 'photos'`. */
  photos?: readonly string[]
  /** False until someone at FETSA has confirmed the beat. Unconfirmed beats are labelled. */
  confirmed: boolean
}
