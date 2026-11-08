import { contactEmail, socials, type ContactEntry } from '@/data/contacts'
import { heroCopy, notFoundCopy, siteCopy, siteLegal } from '@/data/site'

export const getSiteCopy = () => siteCopy
export const getSiteLegal = () => siteLegal
export const getContactEmail = (): ContactEntry => contactEmail
export const getSocials = (): readonly ContactEntry[] => socials
export const getNotFoundCopy = () => notFoundCopy
export const getHeroCopy = () => heroCopy

/**
 * Where "ask to remove this photo" goes. A real email (one with an `href`) opens a prefilled
 * message; while the address is still a placeholder it opens the contact form on its photo-removal
 * topic, which says which photo (Phase 8 decision 8).
 */
export function getPhotoRemovalHref(slug: string): string {
  const { href } = contactEmail
  if (href?.startsWith('mailto:')) {
    const subject = encodeURIComponent('Photo removal request')
    const body = encodeURIComponent(`Please remove this photo from the FETSA site: ${slug}`)
    return `${href}?subject=${subject}&body=${body}`
  }
  return `/contact?topic=photo-removal&photo=${encodeURIComponent(slug)}#contact-form`
}
