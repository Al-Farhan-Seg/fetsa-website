import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ComponentProps } from 'react'

import { buttonClasses, type ButtonSize, type ButtonVariant } from './button-styles'
import { isExternal, SmartLink } from './SmartLink'

interface ButtonLinkProps extends Omit<ComponentProps<typeof SmartLink>, 'children'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a trailing arrow. External links always get the diagonal one. */
  arrow?: boolean
  children: string
}

/** A link that looks like a Button. Use for navigation; use Button for actions. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  arrow = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  const external = isExternal(href)
  const Icon = external ? ArrowUpRight : ArrowRight
  return (
    <SmartLink
      href={href}
      className={buttonClasses(variant, size, `group/btn ${className ?? ''}`)}
      {...rest}
    >
      {children}
      {(arrow || external) && (
        <Icon
          aria-hidden
          className="size-5 motion-safe:transition-transform motion-safe:group-hover/btn:translate-x-0.5"
        />
      )}
    </SmartLink>
  )
}
