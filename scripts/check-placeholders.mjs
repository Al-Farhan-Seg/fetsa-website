// Launch gate: fails while any placeholder contact or footer line is still in the data.
//
//   npm run check:placeholders
//
// src/data/contacts.ts and src/data/site.ts hold stand-ins (made-up handles, a mailbox on the
// reserved .example domain, a credit and copyright line) that Al-Farhan asked for so the footer
// and menu look finished. None of it is real. Replace each entry with the real one and set
// `placeholder: false`. Not part of `build`, so it does not block development; it belongs on the
// Phase 10 launch checklist.
import { existsSync, readFileSync } from 'node:fs'

const files = ['src/data/contacts.ts', 'src/data/site.ts']
const found = []

for (const file of files) {
  const lines = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').split('\n')
  lines.forEach((line, index) => {
    if (/placeholder:\s*true/.test(line)) found.push(`${file}:${index + 1}  ${line.trim()}`)
  })
}

// Phase 8: the forms post to VITE_FORM_ENDPOINT. With none set a production build shows "this form
// is not open yet", so the launch gate fails until the environment names one (a Pages build
// variable, or a git-ignored .env.production).
const hasEndpoint = (text) => /^VITE_FORM_ENDPOINT=\S+/m.test(text)
const endpointSet =
  (process.env.VITE_FORM_ENDPOINT ?? '').trim() !== '' ||
  ['.env.production', '.env'].some(
    (file) => existsSync(file) && hasEndpoint(readFileSync(file, 'utf8')),
  )
if (!endpointSet) {
  found.push('VITE_FORM_ENDPOINT is not set: the Get Involved and Contact forms cannot send')
}

if (found.length > 0) {
  console.error(
    `${found.length} placeholder entr${found.length === 1 ? 'y' : 'ies'} still in the data or setup:`,
  )
  for (const entry of found) console.error(`  ${entry}`)
  console.error(
    'Replace placeholders with real values (`placeholder: false`) and set the form endpoint.',
  )
  process.exit(1)
}
console.log('No placeholder entries left.')
