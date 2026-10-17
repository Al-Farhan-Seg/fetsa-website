import { memo } from 'react'

import { Container } from '@/components/layout/Container'
import { ContactList } from '@/components/layout/ContactList'
import { Seal } from '@/components/ui/Seal'
import { SmartLink } from '@/components/ui/SmartLink'
import { getFooterColumns } from '@/lib/content/navigation'
import { getSiteCopy, getSiteLegal } from '@/lib/content/site'

/**
 * The footer on every page (PRD): three link columns, a brand column with the seal, the contacts
 * and the university, and a bottom bar. It is chrome, so it does not perform: the only motion is
 * a link underline drawing in. The seal's hover ring waits for the ring device in Phase 6.
 */
export const Footer = memo(function Footer() {
  const columns = getFooterColumns()
  const copy = getSiteCopy()
  const legal = getSiteLegal()
  const year = new Date().getFullYear()

  return (
    <footer data-surface="obsidian" className="py-section-tight">
      <Container>
        <div className="grid gap-block lg:grid-cols-4">
          <div className="order-first flex flex-col gap-5 lg:order-last">
            <Seal size={96} />
            <p className="max-w-xs text-body">{copy.description}</p>
            <p className="font-display font-bold">{copy.university}</p>
            <ContactList />
          </div>

          <div className="grid grid-cols-2 gap-x-block gap-y-block lg:col-span-3 lg:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.title} aria-labelledby={`footer-${column.title}`}>
                <h2
                  id={`footer-${column.title}`}
                  className="font-display text-small font-bold text-muted"
                >
                  {column.title}
                </h2>
                <ul className="mt-3 flex flex-col">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <SmartLink
                        href={link.href}
                        className="group inline-block py-1.5 whitespace-nowrap transition-colors dur-instant ease-out hover:text-accent"
                      >
                        <span className="relative">
                          {link.label}
                          <span
                            aria-hidden
                            className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-spark transition-transform dur-instant ease-out group-hover:scale-x-100"
                          />
                        </span>
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-block flex flex-col gap-2 border-t border-line pt-6 text-small text-muted sm:flex-row sm:flex-wrap sm:justify-between">
          <p>
            © {year} {legal.copyrightHolder}
          </p>
          <p>{copy.unofficial}</p>
          <p>{legal.credit}</p>
        </div>
      </Container>
    </footer>
  )
})
