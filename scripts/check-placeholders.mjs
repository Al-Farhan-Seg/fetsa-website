// Launch gate: fails while any placeholder contact or footer line is still in the data.
//
//   npm run check:placeholders
//
// src/data/contacts.ts and src/data/site.ts hold stand-ins (made-up handles, a mailbox on the
// reserved .example domain, a credit and copyright line) that Al-Farhan asked for so the footer
// and menu look finished. None of it is real. Replace each entry with the real one and set
// `placeholder: false`. Not part of `build`, so it does not block development; it belongs on the
// Phase 10 launch checklist.
import { readFileSync } from 'node:fs'

const files = ['src/data/contacts.ts', 'src/data/site.ts']
const found = []

for (const file of files) {
  const lines = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').split('\n')
  lines.forEach((line, index) => {
    if (/placeholder:\s*true/.test(line)) found.push(`${file}:${index + 1}  ${line.trim()}`)
  })
}

if (found.length > 0) {
  console.error(`${found.length} placeholder entr${found.length === 1 ? 'y' : 'ies'} still in the data:`)
  for (const entry of found) console.error(`  ${entry}`)
  console.error('Replace them with real values and set `placeholder: false`.')
  process.exit(1)
}
console.log('No placeholder entries left.')
