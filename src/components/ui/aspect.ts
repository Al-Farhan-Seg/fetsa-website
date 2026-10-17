export type Aspect = 'native' | 'landscape' | 'square' | 'portrait'

/** Deliberate crops. `native` is the 3:2 the photos are shot and converted in. */
export const aspectClasses: Record<Aspect, string> = {
  native: 'aspect-3/2',
  landscape: 'aspect-video',
  square: 'aspect-square',
  portrait: 'aspect-4/5',
}
