import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react'

import type { FieldErrors, FormKind, FormValues } from '@/lib/forms/schema'
import { submitForm, type SubmitResult } from '@/lib/forms/submit'

export type FormStatus = 'idle' | 'sending' | 'sent' | 'error'
export type FailureReason = Extract<SubmitResult, { ok: false }>['reason']

/**
 * Everything a form needs besides its fields: values, inline errors, the send and its outcome.
 * Validation runs on submit (a half-typed email is not an error yet); the first field with a
 * problem takes focus and each error is announced by its Field. A failed send keeps every answer
 * and offers the same button again. The honeypot and the time since the form appeared go to the
 * server with the values.
 */
export function useFormController<K extends FormKind>(
  kind: K,
  initial: FormValues[K],
  validate: (values: FormValues[K]) => FieldErrors<FormValues[K]>,
) {
  const [values, setValues] = useState<FormValues[K]>(initial)
  const [errors, setErrors] = useState<FieldErrors<FormValues[K]>>({})
  const [status, setStatus] = useState<FormStatus>('idle')
  const [failure, setFailure] = useState<FailureReason | null>(null)
  const [website, setWebsite] = useState('')
  const [attempt, setAttempt] = useState(0)
  const shownAt = useRef(0)

  useEffect(() => {
    shownAt.current = performance.now()
  }, [])

  const set = useCallback(<F extends keyof FormValues[K]>(field: F, value: FormValues[K][F]) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) =>
      field in current
        ? (Object.fromEntries(
            Object.entries(current).filter(([key]) => key !== field),
          ) as FieldErrors<FormValues[K]>)
        : current,
    )
  }, [])

  const submit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (status === 'sending') return
      const found = validate(values)
      setErrors(found)
      if (Object.keys(found).length > 0) {
        setAttempt((count) => count + 1)
        return
      }
      setStatus('sending')
      setFailure(null)
      void submitForm(kind, values, {
        website,
        elapsedMs: Math.round(performance.now() - shownAt.current),
      }).then((result) => {
        if (result.ok) {
          setStatus('sent')
        } else {
          setFailure(result.reason)
          setStatus('error')
        }
      })
    },
    [kind, status, validate, values, website],
  )

  const reset = useCallback(() => {
    setValues(initial)
    setErrors({})
    setStatus('idle')
    setFailure(null)
    setWebsite('')
    shownAt.current = performance.now()
  }, [initial])

  /** `attempt` counts failed validations; the form moves focus to the first error when it changes. */
  return { values, errors, status, failure, website, setWebsite, set, submit, reset, attempt }
}

export type FormController<K extends FormKind> = ReturnType<typeof useFormController<K>>
