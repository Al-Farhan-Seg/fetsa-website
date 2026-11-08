import { CircleAlert, CircleCheck } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@/components/ui/Button'
import { getFormStates } from '@/lib/content/pages'
import { getContactEmail } from '@/lib/content/site'
import { formsOpen } from '@/lib/forms/submit'
import type { FormKind } from '@/lib/forms/schema'

import type { FormController } from './useFormController'

interface FormFrameProps<K extends FormKind> {
  controller: FormController<K>
  submitLabel: string
  /** One line under the fields: who receives this and what it is used for. */
  notice: string
  /** Replaces the default success message, for a form that does not promise a reply. */
  successTitle?: string
  successBody?: string
  children: ReactNode
}

/**
 * The shell shared by both forms: the closed note when nothing can receive a submission, the
 * success panel, and otherwise the fields, a hidden honeypot, the notice, a failure banner and the
 * send button. States are designed, never browser alerts: success and failure are announced to
 * screen readers (`role="status"` and `role="alert"`) and carry an icon as well as colour.
 */
export function FormFrame<K extends FormKind>({
  controller,
  submitLabel,
  notice,
  successTitle,
  successBody,
  children,
}: FormFrameProps<K>) {
  const text = getFormStates()
  const successRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const { status, failure, attempt } = controller

  // After a failed validation, take the keyboard to the first field that needs attention.
  useEffect(() => {
    if (attempt === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  // The panel replaces the form, so the keyboard would otherwise be left on nothing.
  useEffect(() => {
    if (status === 'sent') successRef.current?.focus()
  }, [status])

  if (!formsOpen) {
    const email = getContactEmail()
    return (
      <div className="flex flex-col gap-3 rounded-md border border-dashed border-edge p-6">
        <p className="font-display text-h3 text-balance">{text.closedTitle}</p>
        <p className="text-body text-muted">
          {text.closedBody}
          {email.href ? (
            <>
              {' '}
              <a href={email.href} className="text-accent underline underline-offset-4">
                {email.value}
              </a>
            </>
          ) : (
            <> {email.value}</>
          )}
        </p>
      </div>
    )
  }

  if (status === 'sent') {
    return (
      <div
        ref={successRef}
        role="status"
        tabIndex={-1}
        className="flex flex-col items-start gap-4 rounded-md border border-edge p-6 outline-offset-3 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <CircleCheck aria-hidden className="size-8 text-spark" />
        <p className="font-display text-h3 text-balance">{successTitle ?? text.successTitle}</p>
        <p className="text-body text-muted">{successBody ?? text.successBody}</p>
        <Button variant="secondary" onClick={controller.reset}>
          {text.again}
        </Button>
      </div>
    )
  }

  const failureText =
    failure === 'network'
      ? text.errorNetwork
      : failure === 'invalid'
        ? text.errorInvalid
        : text.errorServer
  const hasErrors = Object.keys(controller.errors).length > 0

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={controller.submit}
      aria-busy={status === 'sending' || undefined}
      className="flex flex-col gap-6"
    >
      {children}

      {/* The honeypot: invisible to people and to screen readers; a bot that fills it is dropped. */}
      <div aria-hidden className="sr-only">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={controller.website}
            onChange={(event) => {
              controller.setWebsite(event.target.value)
            }}
          />
        </label>
      </div>

      <p className="text-small text-muted">{notice}</p>

      {hasErrors && (
        <p role="alert" className="flex items-start gap-2 text-small font-medium text-fg">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-spark" />
          {text.fixErrors}
        </p>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-spark p-4 text-body"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-spark" />
          <div className="flex flex-col gap-1">
            <p className="font-display font-bold">{text.errorTitle}</p>
            <p className="text-muted">{failureText}</p>
          </div>
        </div>
      )}

      <div>
        <Button type="submit" loading={status === 'sending'}>
          {status === 'sending' ? text.sending : status === 'error' ? text.retry : submitLabel}
        </Button>
      </div>
    </form>
  )
}
