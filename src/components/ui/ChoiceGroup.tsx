import { CircleAlert } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

interface ChoiceGroupProps {
  legend: string
  hint?: string
  error?: string
  required?: boolean
  className?: string
  children: ReactNode
}

/** Radios or checkboxes that answer one question, in a fieldset so the legend is read with each. */
export function ChoiceGroup({
  legend,
  hint,
  error,
  required = false,
  className,
  children,
}: ChoiceGroupProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <fieldset aria-describedby={describedBy} className={cn('flex flex-col gap-1', className)}>
      <legend className="mb-1 text-small font-medium text-fg">
        {legend}
        {required && <span className="font-normal text-muted"> (required)</span>}
      </legend>
      {hint && (
        <p id={hintId} className="mb-1 text-small text-muted">
          {hint}
        </p>
      )}
      {children}
      <div aria-live="polite">
        {error && (
          <p id={errorId} className="mt-1 flex items-start gap-2 text-small font-medium text-fg">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-spark" />
            {error}
          </p>
        )}
      </div>
    </fieldset>
  )
}
