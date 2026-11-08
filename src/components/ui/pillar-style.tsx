import {
  BookOpen,
  CalendarDays,
  Compass,
  Cpu,
  Megaphone,
  Users,
  type LucideIcon,
} from 'lucide-react'

/**
 * The pillar accent set (Phase 7 decision 2): six existing palette tokens, each with the text
 * colour that clears 4.5:1 on it (ember with black 5.70, rust with white 8.92 and about 11.7,
 * bone and stone-300 with ink, bark-700 with bone). `Pillar.accent` in src/data names one.
 * Classes are written out in full so Tailwind can see them.
 */
const accents = {
  ember: 'bg-ember text-black',
  bone: 'bg-bone text-ink',
  'rust-600': 'bg-rust-600 text-white',
  'stone-300': 'bg-stone-300 text-ink',
  'bark-700': 'bg-bark-700 text-bone',
  'rust-700': 'bg-rust-700 text-white',
} as const

const icons = {
  megaphone: Megaphone,
  'book-open': BookOpen,
  cpu: Cpu,
  users: Users,
  compass: Compass,
  'calendar-days': CalendarDays,
} as const satisfies Record<string, LucideIcon>

export type PillarAccent = keyof typeof accents
export type PillarIconName = keyof typeof icons

/** The panel's background and text classes. An unknown name throws, so a data typo cannot ship. */
export function pillarAccentClasses(accent: string | undefined): string {
  if (accent === undefined) return accents.bone
  if (!(accent in accents)) throw new Error(`Unknown pillar accent: ${accent}`)
  return accents[accent as PillarAccent]
}

/** The pillar's icon, or nothing when the pillar has none. An unknown name throws. */
export function PillarIcon({ name, className }: { name: string | undefined; className?: string }) {
  if (name === undefined) return null
  if (!(name in icons)) throw new Error(`Unknown pillar icon: ${name}`)
  const Icon = icons[name as PillarIconName]
  return <Icon aria-hidden className={className} />
}
