// Fails if any colour pair the surface system produces drops below WCAG contrast.
//
// Reads the palette from src/styles/tokens.css and every surface block from
// src/styles/surfaces.css, resolves each `var(--color-*)` role to its hex, and checks:
//   4.5:1  text: fg, muted and accent on the surface; the primary label on its fill, hover, pressed
//   3:1    non-text: the focus ring, form-control edges and sparks on the surface
// A gradient surface (--surface-bg-end differs from --surface-bg) is checked at both ends.
// Nothing here is a second copy of a colour: change a token or a role and this re-evaluates.
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const tokens = read('../src/styles/tokens.css')
const surfacesCss = read('../src/styles/surfaces.css')

const palette = Object.fromEntries(
  [...tokens.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6});/g)].map((m) => [m[1], m[2]]),
)

const channel = (value) => {
  const v = value / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const errors = []
const resolve = (surface, role, value) => {
  const token = value?.match(/^var\(--color-([a-z0-9-]+)\)$/)?.[1]
  const hex = token ? palette[token] : undefined
  if (!hex) errors.push(`${surface}: --surface-${role} is "${value}", not a palette token`)
  return { token, hex }
}

const surfaces = [
  ...surfacesCss.matchAll(/(?::root,\s*)?\[data-surface='(\w+)'\]\s*\{([^}]*)\}/g),
].filter((m) => m[2].includes('--surface-bg:'))

if (surfaces.length === 0) {
  console.error('No surfaces parsed from src/styles/surfaces.css')
  process.exit(1)
}

const REQUIRED = [
  'bg',
  'bg-end',
  'fg',
  'muted',
  'accent',
  'spark',
  'edge',
  'ring',
  'primary-bg',
  'primary-hover',
  'primary-active',
  'primary-fg',
]

let checked = 0
let lowest = Infinity
const rows = []

for (const [, name, body] of surfaces) {
  const roles = Object.fromEntries(
    [...body.matchAll(/--surface-([a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  )
  const hex = {}
  const tok = {}
  for (const role of REQUIRED) {
    if (roles[role] === undefined) {
      errors.push(`${name}: --surface-${role} is missing`)
      continue
    }
    const resolved = resolve(name, role, roles[role])
    hex[role] = resolved.hex
    tok[role] = resolved.token
  }
  if (REQUIRED.some((role) => hex[role] === undefined)) continue

  const grounds = [...new Set([hex.bg, hex['bg-end']])]
  const pairs = [
    ...[
      ['fg', 4.5],
      ['muted', 4.5],
      ['accent', 4.5],
      ['spark', 3],
      ['edge', 3],
      ['ring', 3],
    ].flatMap(([role, min]) =>
      grounds.map((ground) => ({
        label: `${role} (${tok[role]}) on ${ground === hex.bg ? tok.bg : tok['bg-end']}`,
        a: hex[role],
        b: ground,
        min,
      })),
    ),
    ...['primary-bg', 'primary-hover', 'primary-active'].map((fill) => ({
      label: `label (${tok['primary-fg']}) on ${fill} (${tok[fill]})`,
      a: hex['primary-fg'],
      b: hex[fill],
      min: 4.5,
    })),
  ]

  for (const pair of pairs) {
    const value = ratio(pair.a, pair.b)
    checked += 1
    lowest = Math.min(lowest, value / pair.min)
    rows.push(`${name.padEnd(9)} ${value.toFixed(2).padStart(5)}  (min ${pair.min})  ${pair.label}`)
    if (value < pair.min) {
      errors.push(
        `${name}: ${pair.label} is ${value.toFixed(2)}:1, needs ${pair.min}:1 (${pair.a} on ${pair.b})`,
      )
    }
  }
}

if (process.argv.includes('--list')) console.log(rows.join('\n'))

if (errors.length > 0) {
  console.error('Contrast check failed:\n  ' + errors.join('\n  '))
  process.exit(1)
}
console.log(`Contrast OK: ${checked} pairs on ${surfaces.length} surfaces.`)
