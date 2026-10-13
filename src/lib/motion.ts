/*
 * Motion tokens as numbers, for GSAP and Motion (neither can read CSS custom properties cheaply).
 * Durations and staggers are seconds; distances are pixels.
 * The CSS twin is src/styles/tokens.css. `npm run check:tokens` keeps the two identical.
 * Keep one entry per line: the checker parses this file.
 */

export const dur = {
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
