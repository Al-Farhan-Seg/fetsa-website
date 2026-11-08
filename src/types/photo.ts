/** One width in a photo's WebP ladder, read from `runtime.json` or `archive.json`. */
export interface PhotoVariant {
  file: string
  width: number
  height: number
}

/** An entry of src/assets/images/photos/manifest.json, which `npm run images` writes. */
export interface PhotoRecord {
  slug: string
  /** `keep` is for the site at large; `archive` is for Our Story only. */
  class: 'keep' | 'archive'
  hero: boolean
  /** Describes only what is visible; carries no names. */
  alt: string
  /** Where the subject sits, 0 to 1 from the left and top. Crops keep it in frame. */
  focal: readonly number[]
  width: number
  height: number
  variants: { sm: PhotoVariant; md: PhotoVariant; lg: PhotoVariant }
  /** A 24px WebP as a data URI, painted behind the image while it loads. */
  blur: string
}
