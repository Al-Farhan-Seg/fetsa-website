import { SmartLink } from '@/components/ui/SmartLink'
import type { ContactEntry } from '@/data/contacts'
import { getContactEmail, getSocials } from '@/lib/content/site'

function Entry({ entry }: { entry: ContactEntry }) {
  const body = (
    <>
      <span className="text-muted">{entry.label}</span>
      <span className="font-mono text-small text-fg">{entry.value}</span>
    </>
  )
  // An entry with no `href` (a placeholder, see src/data/contacts.ts) is plain text on purpose.
  return entry.href ? (
    <SmartLink
      href={entry.href}
      className="flex flex-col py-1 transition-colors dur-instant ease-out hover:text-accent"
    >
      {body}
    </SmartLink>
  ) : (
    <span className="flex flex-col py-1">{body}</span>
  )
}

/** The email and social handles, from src/data/contacts.ts. Used by the footer and the menu. */
export function ContactList() {
  const entries = [getContactEmail(), ...getSocials()]
  return (
    <ul className="grid grid-cols-2 gap-x-block gap-y-2 text-small sm:grid-cols-3 lg:grid-cols-1">
      {entries.map((entry) => (
        <li key={entry.id}>
          <Entry entry={entry} />
        </li>
      ))}
    </ul>
  )
}
