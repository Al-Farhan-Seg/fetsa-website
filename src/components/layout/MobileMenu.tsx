import { useEffect, useRef, useState, type RefObject } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import { BrandLink } from '@/components/layout/BrandLink'
import { Container } from '@/components/layout/Container'
import { ContactList } from '@/components/layout/ContactList'
import { MenuToggle } from '@/components/layout/MenuToggle'
import { MenuSheet } from '@/components/motion/MenuSheet'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useModalBehaviour } from '@/hooks/useModalBehaviour'
import { getCallToAction, getPrimaryNav, getSecondaryNav } from '@/lib/content/navigation'
import { getSiteCopy } from '@/lib/content/site'
import { cn } from '@/lib/utils/cn'

interface MobileMenuProps {
  open: boolean
  /** When it closes, remove it at once instead of animating out (the wipe is hiding the change). */
  instantClose: boolean
  onClose: () => void
  /** The header's menu button: the circle grows from it and focus returns to it. */
  toggleRef: RefObject<HTMLButtonElement | null>
}

/**
 * The full-screen menu for widths below `lg`. A dialog of its own (not a native <dialog>, whose
 * top layer would sit above the route wipe): when a link is tapped the wipe covers the menu and
 * the shell closes it underneath. The page behind it is inert (see PageShell).
 */
export function MobileMenu({ open, instantClose, onClose, toggleRef }: MobileMenuProps) {
  const [mounted, setMounted] = useState(open)
  const sheetRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const desktop = useMediaQuery('(min-width: 64rem)')
  const copy = getSiteCopy()
  const primary = getPrimaryNav()
  const secondary = getSecondaryNav()
  const cta = getCallToAction()

  // Mount on open; MenuSheet reports back when its exit animation has finished.
  if (open && !mounted) setMounted(true)
  if (!open && instantClose && mounted) setMounted(false)

  // The desktop header takes over from `lg`: a menu left open on rotate or resize closes.
  useEffect(() => {
    if (open && desktop) onClose()
  }, [open, desktop, onClose])

  useModalBehaviour({ active: open, containerRef: sheetRef, returnFocusRef: toggleRef, onClose })

  if (!mounted) return null

  // A link to the page already shown causes no route change, so no wipe will close the menu.
  const closeIfCurrent = (href: string) => {
    if (href === location.pathname) onClose()
  }

  return (
    <div ref={sheetRef}>
      <MenuSheet
        open={open}
        originRef={toggleRef}
        onExited={() => {
          setMounted(false)
        }}
        id="mobile-menu"
        label="Menu"
      >
        <Container className="flex min-h-full flex-col pb-block">
          <div className="flex h-header shrink-0 items-center justify-between gap-6">
            <BrandLink />
            <MenuToggle open label="Close menu" onClick={onClose} />
          </div>

          <nav aria-label="Menu" className="my-block flex flex-col gap-block">
            <ul className="flex flex-col">
              {primary.map((link, index) => (
                <li key={link.href} data-menu-item className="border-b border-line">
                  <NavLink
                    to={link.href}
                    data-autofocus={index === 0 ? '' : undefined}
                    onClick={() => {
                      closeIfCurrent(link.href)
                    }}
                    className={({ isActive }) =>
                      cn(
                        'flex items-baseline gap-4 py-3 font-display text-h2 font-extrabold transition-colors dur-instant ease-out hover:text-accent sm:text-h1',
                        isActive && 'text-accent',
                      )
                    }
                  >
                    <span aria-hidden className="w-6 font-mono text-label font-medium text-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div data-menu-item>
              <ButtonLink
                href={cta.href}
                arrow
                className="w-full sm:w-auto"
                onClick={() => {
                  closeIfCurrent(cta.href)
                }}
              >
                {cta.label}
              </ButtonLink>
            </div>

            <ul data-menu-item className="flex flex-wrap gap-x-6 gap-y-1">
              {secondary.map((link) => (
                <li key={link.href}>
                  <NavLink
                    to={link.href}
                    onClick={() => {
                      closeIfCurrent(link.href)
                    }}
                    className={({ isActive }) =>
                      cn(
                        'block py-2 transition-colors dur-instant ease-out hover:text-accent',
                        isActive ? 'text-accent' : 'text-muted',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div data-menu-item className="mt-auto flex flex-col gap-4 border-t border-line pt-6">
            <ContactList />
            <p className="text-small text-muted">{copy.university}</p>
          </div>
        </Container>
      </MenuSheet>
    </div>
  )
}
