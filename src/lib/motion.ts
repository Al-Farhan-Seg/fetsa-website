/*
 * Motion tokens as numbers, for GSAP and Motion (neither can read CSS custom properties cheaply).
 * Durations and staggers are seconds; distances are pixels.
 * The CSS twin is src/styles/tokens.css. `npm run check:tokens` keeps the two identical.
 * Keep one entry per line: the checker parses this file.
 */

export const dur = {
  /** Reduced-motion reveal and route crossfade (PRD: 0.2s opacity fades). */
  fade: 0.2,
  instant: 0.15,
  quick: 0.35,
  base: 0.6,
  slow: 0.9,
  epic: 1.4,
} as const

export const ease = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const

export const spring = {
  stiffness: 260,
  damping: 28,
} as const

export const stagger = {
  tight: 0.04,
  base: 0.08,
} as const

export const distance = {
  rise: 40,
  drift: 120,
} as const

/** Marquee travel in pixels per second. */
export const velocity = {
  calm: 40,
  brisk: 90,
} as const

/** Scroll constants, JS only (not mirrored in CSS). */
export const scroll = {
  /** Lenis smoothing, 0 to 1; lower is softer. */
  lerp: 0.1,
  /** Marquee speed-up while scrolling: the top multiplier, reached at `boostVelocity` px/s. */
  boostMax: 3,
  boostVelocity: 3000,
} as const

/** Reveal geometry. `scale` is how enlarged a photo starts when it settles into its frame. */
export const reveal = {
  scale: 1.12,
} as const

/** Magnetic pull as a fraction of the pointer's offset from the button centre. */
export const magnet = {
  subtle: 0.2,
  base: 0.35,
} as const

/**
 * The route wipe, in seconds. It must never take longer than `ceiling` (PRD). The cover takes
 * `dur.quick`; the clear is shorter, since exits are faster than entrances and a slow phone adds
 * about 0.1s of scheduling on top (measured at 4x CPU in Phase 4: 0.83s with a 0.35s clear).
 */
export const transition = {
  ceiling: 0.8,
  clear: 0.25,
} as const

/**
 * The hero seal sequence (PRD signature moment 1). JS only. `rotate` is degrees of ring turn over
 * the scroll; `idleTurn` is degrees per second and `spin` how many more at `scroll.boostVelocity`.
 * `pinLength` is how long the desktop pin lasts, in viewport heights.
 */
export const hero = {
  pinLength: 1.5,
  rotate: 90,
  idleTurn: 6,
  spin: 120,
  holdScale: 1.3,
  ringScale: 1.6,
  phoneScale: 1.6,
  introScale: 0.94,
  lift: 90,
} as const
