import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { getShopCopy } from '@/lib/content/shopCopy'
import { validateNotify, type NotifyValues } from '@/lib/forms/schema'

import { FormFrame } from './FormFrame'
import { useFormController } from './useFormController'

const initial: NotifyValues = { email: '' }

/**
 * The Shop's "tell me when there is something": one email field on the same form kit and the same
 * endpoint as the other forms. Nothing is stored; the address reaches the FETSA inbox only.
 */
export function NotifyForm() {
  const copy = getShopCopy().notify
  const form = useFormController('notify', initial, validateNotify)
  const { values, errors, set } = form

  return (
    <FormFrame
      controller={form}
      submitLabel={copy.submit}
      notice={copy.notice}
      successTitle={copy.successTitle}
      successBody={copy.successBody}
    >
      <Field label="Email" required error={errors.email}>
        {(control) => (
          <Input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={(event) => {
              set('email', event.target.value)
            }}
            {...control}
          />
        )}
      </Field>
    </FormFrame>
  )
}
