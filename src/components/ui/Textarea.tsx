import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils/cn'

import { controlClasses } from './field-styles'

/** A multi-line text control. Wrap it in a Field, which supplies id, hint and error wiring. */
export function Textarea({ rows = 5, className, ...rest }: ComponentProps<'textarea'>) {
  return (
    <textarea
      rows={rows}
      className={cn(controlClasses, 'min-h-32 resize-y py-3', className)}
      {...rest}
    />
  )
}
