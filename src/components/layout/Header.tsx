import type { Ref } from 'react'
import { NavLink } from 'react-router-dom'

import { BrandLink } from '@/components/layout/BrandLink'
import { MenuToggle } from '@/components/layout/MenuToggle'
import { Container } from '@/components/layout/Container'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { useFirstSurface } from '@/hooks/useFirstSurface'
import { useMotionMode } from '@/hooks/useMotionMode'
import { useScrolled } from '@/hooks/useScrolled'
import { getCallToAction, getPrimaryNav } from '@/lib/content/navigation'
import { cn } from '@/lib/utils/cn'
import type { Surface } from '@/types/surface'

/** Scroll distance, in pixels, after which the header turns solid. */
const SOLID_AFTER = 48

interface HeaderProps {
  menuOpen: boolean
  onOpenMenu: () => void
  toggleRef: Ref<HTMLButtonElement>
}

/**
 * The fixed header. At the top it is transparent over a first section that is `obsidian` or
 * `rust` (it takes that surface, so text and focus rings keep their contrast), and solid
 * `obsidian` from the start over `paper` or `bone`. Scrolled, it is always solid obsidian and the
 * bar and seal shrink. Only opacity and transform change. Blur sits behind it from `lg` up only.
 */
export function Header({ menuOpen, onOpenMenu, toggleRef }: HeaderProps) {
  const first = useFirstSurface()
  const scrolled = useScrolled(SOLID_AFTER)
  const reduced = useMotionMode() === 'reduced'
  const overDark = first === 'obsidian' || first === 'rust'
  const solid = scrolled || !overDark
  const surface: Surface = !solid && first === 'rust' ? 'rust' : 'obsidian'
  const shrunk = scrolled && !reduced
  const links = getPrimaryNav()
  const cta = getCallToAction()

  return (
    <header
      data-surface={surface}
      data-scrolled={scrolled || undefined}
      className="fixed inset-x-0 top-0 z-header h-header bg-transparent bg-none text-fg"
    >
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 origin-top bg-obsidian transition dur-quick ease-out lg:bg-obsidian/92 lg:backdrop-blur-md',
          solid ? 'opacity-100' : 'opacity-0',
          shrunk && 'header-bar-shrunk',
        )}
      />
      <Container className="relative flex h-full items-center justify-between gap-6">
        <BrandLink
          className={cn(
            'transition-transform dur-quick ease-out',
            shrunk && 'header-lockup-shrunk',
          )}
        />
        <div className="hidden items-center gap-8 lg:flex">
          <nav aria-label="Primary">
            <ul className="flex items-center gap-8">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink
                    to={link.href}
                    className={({ isActive }) =>
                      cn(
                        'group relative block py-2 font-display font-bold transition-colors dur-instant ease-out hover:text-accent',
                        isActive && 'text-accent',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {link.label}
                        <span
                          aria-hidden
                          className={cn(
                            'absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-spark transition-transform dur-instant ease-out group-hover:scale-x-100',
                            isActive ? 'scale-x-100' : 'scale-x-0',
                          )}
                        />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink href={cta.href} arrow>
            {cta.label}
          </ButtonLink>
        </div>
        <MenuToggle
          ref={toggleRef}
          open={false}
          label="Menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={onOpenMenu}
          className="lg:hidden"
        />
      </Container>
    </header>
  )
}
