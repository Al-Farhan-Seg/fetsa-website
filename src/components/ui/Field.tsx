import { CircleAlert } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/utils/cn'

/** What a control needs from its Field so label, hint and error are announced with it. */
export interface FieldControlProps {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
  required: boolean
}

interface FieldProps {
  label: string
  hint?: string
  /** The message that names the problem and the way out. Shown with an icon, never colour alone. */
  error?: string
  required?: boolean
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

/**
 * Label, hint, control and error for one input. The control is a render prop so the ids and ARIA
 * wiring cannot be forgotten:
 *
 *   <Field label="Name">{(control) => <Input name="name" {...control} />}</Field>
 */
export function Field({ label, hint, error, required = false, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-small font-medium text-fg">
        {label}
        {required && <span className="font-normal text-muted"> (required)</span>}
      </label>
      {hint && (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required,
      })}
      <div aria-live="polite">
        {error && (
          <p id={errorId} className="flex items-start gap-2 text-small font-medium text-fg">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-spark" />
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
