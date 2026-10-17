// Phase 7 gate: fails until PILLARS.md has been filled in.
//
//   npm run check:pillars
//
// Passes when the status line says PROVIDED, "Provided by" is filled in, and three to six pillar
// blocks in section 10 each have a Title, a Summary and a Body. An empty "Confirmed by" is only
// a warning (the content is a draft until an officer confirms it). It is not part of `build`, so
// it does not block earlier phases; CLAUDE.md requires it to pass before Phase 7 starts.
import { readFileSync } from 'node:fs'

const text = readFileSync(new URL('../PILLARS.md', import.meta.url), 'utf8')

const line = (label) => text.match(new RegExp(`^${label}:[ \\t]*(.*)$`, 'm'))?.[1].trim() ?? ''

const problems = []
const warnings = []

const status = line('Status')
if (status !== 'PROVIDED') {
  problems.push(`Status is "${status}", not PROVIDED`)
}
if (line('Provided by') === '') problems.push('"Provided by" is empty')
if (line('Confirmed by \\(FETSA officer, name and role\\)') === '') {
  warnings.push('No FETSA officer has confirmed the pillars yet; treat the copy as a draft')
}

// Pillar blocks live in section 10, after the "## 10." heading.
const answers = text.slice(text.search(/^## 10\./m))
const blocks = answers.split(/^### Pillar \d+\s*$/m).slice(1)

// A field's value is its first line plus any continuation lines up to the next field name.
const FIELDS = [
  'Title',
  'Summary',
  'Body',
  'Real examples',
  'Run by',
  'Link',
  'Icon idea',
  'Accent preference',
]
const field = (block, name) => {
  const start = block.search(new RegExp(`^${name}:`, 'm'))
  if (start === -1) return ''
  const rest = block.slice(start + name.length + 1)
  const next = rest.search(new RegExp(`^(${FIELDS.join('|')}):`, 'm'))
  return (next === -1 ? rest : rest.slice(0, next)).replace(/^## .*$/gm, '').trim()
}

const filled = blocks.filter((block) =>
  ['Title', 'Summary', 'Body'].every((f) => field(block, f) !== ''),
)
const partial = blocks.filter(
  (block) =>
    field(block, 'Title') !== '' && !['Summary', 'Body'].every((f) => field(block, f) !== ''),
)

if (filled.length < 3) problems.push(`${filled.length} complete pillar(s); at least 3 are needed`)
if (filled.length > 6)
  problems.push(`${filled.length} pillars; the sequence is designed for 6 at most`)
if (partial.length > 0) {
  problems.push(`${partial.length} pillar(s) have a Title but no Summary or Body`)
}

for (const w of warnings) console.warn(`warning: ${w}`)
if (problems.length > 0) {
  console.error('PILLARS.md is not ready for Phase 7:\n  ' + problems.join('\n  '))
  console.error('See PILLARS.md for what to provide. Do not start Phase 7 until this passes.')
  process.exit(1)
}
console.log(`PILLARS.md is ready: ${filled.length} pillars provided.`)
