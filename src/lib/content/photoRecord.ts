import type { PhotoRecord } from '@/types/photo'

/** A slim manifest entry, as `npm run images` writes it to runtime.json and archive.json. */
const SIZES = ['sm', 'md', 'lg'] as const

export interface SlimEntry {
  slug: string
  class: string
  hero: boolean
  alt: string
  focal: number[]
  width: number
  height: number
  sizes: number[][]
  blur: string
}

export function toRecord(entry: SlimEntry): PhotoRecord {
  if (entry.class !== 'keep' && entry.class !== 'archive') {
    throw new Error(`Photo ${entry.slug} has an unknown class: ${entry.class}`)
  }
  const [sm, md, lg] = SIZES.map((name, index) => {
    const [width = 0, height = 0] = entry.sizes[index] ?? []
    return { file: `${entry.slug}-${name}.webp`, width, height }
  })
  if (!sm || !md || !lg) throw new Error(`Photo ${entry.slug} is missing a size`)
  return {
    slug: entry.slug,
    class: entry.class,
    hero: entry.hero,
    alt: entry.alt,
    focal: entry.focal,
    width: entry.width,
    height: entry.height,
    variants: { sm, md, lg },
    blur: entry.blur,
  }
}
