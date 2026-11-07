import { contactEmail, socials, type ContactEntry } from '@/data/contacts'
import { heroCopy, notFoundCopy, siteCopy, siteLegal } from '@/data/site'

export const getSiteCopy = () => siteCopy
export const getSiteLegal = () => siteLegal
export const getContactEmail = (): ContactEntry => contactEmail
export const getSocials = (): readonly ContactEntry[] => socials
export const getNotFoundCopy = () => notFoundCopy
export const getHeroCopy = () => heroCopy
