import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { controlClasses } from './field-styles'

/** A single-line text control. Wrap it in a Field, which supplies id, hint and error wiring. */
export function Input({ type = 'text', className, ...rest }: ComponentProps<'input'>) {
  return <input type={type} className={cn(controlClasses, 'min-h-11', className)} {...rest} />
}
