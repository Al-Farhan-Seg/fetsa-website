import type { ButtonVariant } from '@/components/ui/button-styles'
import type { Aspect } from '@/components/ui/aspect'
import type { PhotoOverlay } from '@/components/ui/Photo'
import type { Surface } from '@/types/surface'

/**
 * Everything the /styleguide shows. It is sample content for judging the system: it states no
 * fact about FETSA, and no page reads it. The Phase 7 to 9 pages bring their own data.
 */

export const sampleNotice =
  'Sample content for judging the system. None of it is FETSA data, and no page reads it.'

export interface SurfaceInfo {
  surface: Surface
  title: string
  lead: string
  accent: 'ember' | 'rust' | 'bone'
}

export const surfaceInfo: readonly SurfaceInfo[] = [
  {
    surface: 'paper',
    title: 'Paper',
    lead: 'The default surface: white, with rust-700 for emphasis. Most content lives here.',
    accent: 'ember',
  },
  {
    surface: 'bone',
    title: 'Bone',
    lead: 'A warm off-white that sets one section apart from the paper around it.',
    accent: 'rust',
  },
  {
    surface: 'rust',
    title: 'Rust',
    lead: 'The brand surface: rust-600 falling to rust-900, with white type and a bone button.',
    accent: 'bone',
  },
  {
    surface: 'obsidian',
    title: 'Obsidian',
    lead: 'The dark surface. Ember carries emphasis, focus and the main button.',
    accent: 'ember',
  },
]

export interface TypeStep {
  step: string
  className: string
  sample: string
  spec: string
}

export const typeSteps: readonly TypeStep[] = [
  {
    step: 'display',
    className: 'font-display text-display text-balance',
    sample: 'Sample display line',
    spec: 'Archivo 800 · 44 to 96px · tracking -0.035em',
  },
  {
    step: 'h1',
    className: 'font-display text-h1 text-balance',
    sample: 'Sample page heading',
    spec: 'Archivo 800 · 36 to 64px · tracking -0.03em',
  },
  {
    step: 'h2',
    className: 'font-display text-h2 text-balance',
    sample: 'Sample section heading',
    spec: 'Archivo 700 · 28 to 44px · tracking -0.02em',
  },
  {
    step: 'h3',
    className: 'font-display text-h3 text-balance',
    sample: 'Sample card or block heading',
    spec: 'Archivo 700 · 20 to 28px · tracking -0.01em',
  },
  {
    step: 'lead',
    className: 'font-sans text-lead max-w-prose',
    sample: 'A lead sentence says what a section is in a line or two, a little larger than body.',
    spec: 'IBM Plex Sans 400 · 18 to 22px',
  },
  {
    step: 'body',
    className: 'font-sans text-body max-w-prose',
    sample:
      'Body copy is set at one rem on a measure of about sixty-five characters, so it reads well on a phone and keeps its rhythm on a wide screen.',
    spec: 'IBM Plex Sans 400 · 16px · line-height 1.6',
  },
  {
    step: 'small',
    className: 'font-sans text-small max-w-prose',
    sample: 'Small text is for hints, captions and the quiet detail under a heading.',
    spec: 'IBM Plex Sans 400 · 14px',
  },
  {
    step: 'label',
    className: 'font-mono text-label uppercase',
    sample: 'Sample label · 12 Oct · 2026',
    spec: 'IBM Plex Mono 500 · 12px · tracking 0.14em · data only',
  },
]

export interface RhythmStep {
  token: string
  className: string
  spec: string
}

export const rhythmSteps: readonly RhythmStep[] = [
  { token: 'section', className: 'h-section', spec: '64 to 144px · between sections' },
  { token: 'section-tight', className: 'h-section-tight', spec: '48 to 96px · denser pages' },
  { token: 'block', className: 'h-block', spec: '24 to 48px · between blocks in a section' },
  { token: 'gutter', className: 'h-gutter', spec: '20 to 56px · page edges' },
]

export const radii = [
  { token: 'sm', className: 'rounded-sm', spec: '6px · small marks' },
  { token: 'md', className: 'rounded-md', spec: '8px · fields and cards' },
  { token: 'pill', className: 'rounded-pill', spec: 'full · buttons, tags, chips' },
] as const

export const roles = [
  { role: 'fg', className: 'bg-fg', use: 'Body and headings' },
  { role: 'muted', className: 'bg-muted', use: 'Secondary text' },
  { role: 'accent', className: 'bg-accent', use: 'Links and emphasis' },
  { role: 'spark', className: 'bg-spark', use: 'Non-text marks' },
  { role: 'edge', className: 'bg-edge', use: 'Control borders' },
  { role: 'line', className: 'bg-line', use: 'Hairlines' },
  { role: 'ring', className: 'bg-ring', use: 'Keyboard focus' },
  { role: 'primary', className: 'bg-primary', use: 'Main button' },
] as const

export type ButtonState = 'default' | 'hover' | 'active' | 'focus' | 'disabled' | 'loading'

export const buttonStates: readonly ButtonState[] = [
  'default',
  'hover',
  'active',
  'focus',
  'disabled',
  'loading',
]

export const buttonVariants: readonly { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'ghost', label: 'Ghost' },
]

export const tags = ['Sample tag', 'Another tag'] as const

export const sampleYears = ['2026', '2025', '2024', '2023'] as const

export const programmes = ['Programme one', 'Programme two', 'Programme three'] as const

export const interests = ['Sample interest A', 'Sample interest B', 'Sample interest C'] as const

export interface SampleCard {
  title: string
  meta: string
  description: string
}

export const sampleCards: readonly SampleCard[] = [
  {
    title: 'A card with a photograph',
    meta: 'Sample date · Sample venue',
    description: 'The whole card is one link, so there is one tab stop and the title names it.',
  },
  {
    title: 'A card without a photograph',
    meta: 'Sample date · Sample venue',
    description: 'No photography yet, so the seal ring stands in. Never a grey box.',
  },
  {
    title: 'A row card sits media beside text from the md breakpoint',
    meta: 'Sample date · Sample venue',
    description: 'Used where a list of items needs room to breathe, such as an events archive.',
  },
  {
    title: 'A card that is not a link',
    meta: 'Sample label',
    description: 'Without an href it is plain content: no hover, no arrow, no tab stop.',
  },
]

export const photoSlugs = {
  /** The frame used for the overlay comparison. */
  overlay: 'ict-fest-2025-panel-with-trophies',
  card: 'ict-fest-2025-audience',
  crops: 'ict-fest-2025-team-around-laptop',
} as const

export const overlays: readonly { overlay: PhotoOverlay; label: string; note: string }[] = [
  { overlay: 'none', label: 'None', note: 'The photograph as shot.' },
  { overlay: 'scrim', label: 'Scrim', note: 'Darkens the foot so text can sit on it.' },
  { overlay: 'duotone', label: 'Duotone', note: 'Grey, then tinted rust. Tames the old decor.' },
]

export const crops: readonly { aspect: Aspect; label: string }[] = [
  { aspect: 'native', label: 'Native 3:2' },
  { aspect: 'landscape', label: 'Landscape 16:9' },
  { aspect: 'square', label: 'Square 1:1' },
  { aspect: 'portrait', label: 'Portrait 4:5' },
]
