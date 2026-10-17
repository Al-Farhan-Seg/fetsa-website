import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'

interface SmartLinkProps extends Omit<ComponentProps<'a'>, 'href'> {
  href: string
}

/** True for absolute http(s) URLs, which leave the site. */
export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href)
}

function isInternal(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//')
}

/**
 * One link primitive for every component: a client-side route for site paths, a plain anchor for
 * everything else (external URLs, mailto:, tel:, #hash). External links get rel="noopener".
 */
export function SmartLink({ href, children, ...rest }: SmartLinkProps) {
  if (isInternal(href)) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} rel={isExternal(href) ? 'noopener noreferrer' : undefined} {...rest}>
      {children}
    </a>
  )
}
