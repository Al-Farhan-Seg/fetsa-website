import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { isExternal, SmartLink } from './SmartLink'

interface TextLinkProps extends ComponentProps<typeof SmartLink> {
  /** Shows a trailing arrow. External links always get the diagonal one. */
  arrow?: boolean
}

/** An inline link. Always underlined, since colour alone must not mark a link. */
export function TextLink({ href, arrow = false, className, children, ...rest }: TextLinkProps) {
  const external = isExternal(href)
  const Icon = external ? ArrowUpRight : ArrowRight
  return (
    <SmartLink
      href={href}
      className={cn(
        'group/link text-accent underline decoration-1 underline-offset-4 transition-colors dur-quick ease-out hover:text-fg hover:decoration-2',
        className,
      )}
      {...rest}
    >
      {children}
      {(arrow || external) && (
        <Icon
          aria-hidden
          className="ml-1 inline size-4 align-text-bottom motion-safe:transition-transform motion-safe:group-hover/link:translate-x-0.5"
        />
      )}
    </SmartLink>
  )
}
