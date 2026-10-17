import { useCallback, useRef, useState } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { SkipLink } from '@/components/layout/SkipLink'
import { PageTransition, type PageTransitionProps } from '@/components/motion/PageTransition'

/**
 * The chrome that persists across routes: skip link, header and footer stay mounted while only the
 * page between them swaps under the route wipe. Everything but the mobile menu goes `inert` while
 * the menu is open, which is what keeps focus inside it. The menu closes once the wipe has covered
 * the screen after a link is tapped, so the wipe, not a second animation, hides the change.
 */
export function PageShell<T>(
  props: Omit<PageTransitionProps<T>, 'onCovered' | 'contentClassName'>,
) {
  const [menuOpen, setMenuOpen] = useState(false)
  // Closed under the wipe: the menu goes at once, since an exit animation would outlast the
  // clear and show through it.
  const [coveredClose, setCoveredClose] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const openMenu = useCallback(() => {
    setCoveredClose(false)
    setMenuOpen(true)
  }, [])
  const closeMenu = useCallback(() => {
    setMenuOpen(false)
  }, [])
  const closeUnderCover = useCallback(() => {
    setCoveredClose(true)
    setMenuOpen(false)
  }, [])

  return (
    <>
      <div inert={menuOpen} className="flex min-h-dvh flex-col">
        <SkipLink />
        <Header menuOpen={menuOpen} onOpenMenu={openMenu} toggleRef={toggleRef} />
        <PageTransition {...props} onCovered={closeUnderCover} contentClassName="flex-1" />
        <Footer />
      </div>
      <MobileMenu
        open={menuOpen}
        instantClose={coveredClose}
        onClose={closeMenu}
        toggleRef={toggleRef}
      />
    </>
  )
}
