// Fails if the motion tokens in src/styles/tokens.css and src/lib/motion.ts differ.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const ts = readFileSync(new URL('../src/lib/motion.ts', import.meta.url), 'utf8')

const kebab = (key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

const cssVar = (name) => {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`))
  return match ? match[1].trim() : undefined
}

const cssNumber = (name, unit) => {
  const raw = cssVar(name)
  if (raw === undefined) return undefined
  return unit && raw.endsWith(unit) ? Number(raw.slice(0, -unit.length)) : Number(raw)
}

const cssBezier = (name) => {
  const raw = cssVar(name)
  const match = raw?.match(/^cubic-bezier\(([^)]+)\)$/)
  return match ? match[1].split(',').map(Number) : undefined
}

const tsGroup = (name) => {
  const match = ts.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\} as const`))
  if (!match) return {}
  const entries = {}
  for (const line of match[1].split('\n')) {
    const entry = line
      .trim()
      .replace(/,$/, '')
      .match(/^(\w+):\s*(.+)$/)
    if (entry) entries[entry[1]] = JSON.parse(entry[2])
  }
  return entries
}

const groups = [
  { ts: 'dur', read: (key) => cssNumber(`dur-${kebab(key)}`, 's') },
  { ts: 'ease', read: (key) => cssBezier(`ease-${kebab(key)}`) },
  { ts: 'spring', read: (key) => cssNumber(`spring-${kebab(key)}`) },
  { ts: 'stagger', read: (key) => cssNumber(`stagger-${kebab(key)}`, 's') },
  { ts: 'distance', read: (key) => cssNumber(`distance-${kebab(key)}`, 'px') },
  { ts: 'velocity', read: (key) => cssNumber(`velocity-${kebab(key)}`) },
]

const errors = []
let checked = 0

for (const group of groups) {
  const values = tsGroup(group.ts)
  if (Object.keys(values).length === 0) {
    errors.push(`src/lib/motion.ts: export "${group.ts}" not found or empty`)
  }
  for (const [key, value] of Object.entries(values)) {
    checked += 1
    const fromCss = group.read(key)
    if (JSON.stringify(fromCss) !== JSON.stringify(value)) {
      errors.push(
        `${group.ts}.${key}: motion.ts has ${JSON.stringify(value)}, tokens.css has ${JSON.stringify(fromCss)}`,
      )
    }
  }
}

if (errors.length > 0) {
  console.error('Motion tokens are out of sync:\n  ' + errors.join('\n  '))
  process.exit(1)
}
console.log(`Motion tokens in sync (${checked} values).`)
