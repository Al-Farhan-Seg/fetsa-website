import { Section } from '@/components/layout/Section'
import { SectionHeader } from '@/components/layout/SectionHeader'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { Divider } from '@/components/ui/Divider'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { NoPhoto } from '@/components/ui/NoPhoto'
import { Photo } from '@/components/ui/Photo'
import { Radio } from '@/components/ui/Radio'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stamp } from '@/components/ui/Stamp'
import { Tag } from '@/components/ui/Tag'
import { Textarea } from '@/components/ui/Textarea'
import { TextLink } from '@/components/ui/TextLink'
import { YearChip } from '@/components/ui/YearChip'
import type { ButtonVariant } from '@/components/ui/button-styles'
import {
  buttonStates,
  buttonVariants,
  interests,
  photoSlugs,
  programmes,
  roles,
  sampleCards,
  sampleYears,
  tags,
  type ButtonState,
  type SurfaceInfo,
} from '@/data/styleguide'
import { getPhoto } from '@/lib/content/photos'

import { StyleguideBlock } from './StyleguideBlock'

function StateButton({ variant, state }: { variant: ButtonVariant; state: ButtonState }) {
  switch (state) {
    case 'hover':
      return (
        <Button variant={variant} data-force="hover">
          Hover
        </Button>
      )
    case 'active':
      return (
        <Button variant={variant} data-force="active">
          Active
        </Button>
      )
    case 'focus':
      return (
        <Button variant={variant} data-force="focus">
          Focus
        </Button>
      )
    case 'disabled':
      return (
        <Button variant={variant} disabled>
          Disabled
        </Button>
      )
    case 'loading':
      return (
        <Button variant={variant} loading>
          Loading
        </Button>
      )
    case 'default':
      return <Button variant={variant}>Default</Button>
  }
}

/** Every primitive on one surface. The page renders this once per surface. */
export function StyleguideKit({ info }: { info: SurfaceInfo }) {
  const { surface } = info
  const cardPhoto = getPhoto(photoSlugs.card)
  const titleId = `${surface}-title`

  return (
    <Section surface={surface} accent={info.accent} id={surface} aria-labelledby={titleId}>
      <div aria-hidden className="mb-6 h-1 w-20 rounded-pill bg-section" />
      <SectionHeader id={titleId} title={`${info.title} surface`} lead={info.lead} />

      <div className="flex flex-col gap-section-tight">
        <StyleguideBlock
          title="Roles"
          note="Components use roles, never colours. The contrast check covers every pair on this surface."
        >
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {roles.map((role) => (
              <li key={role.role} className="flex flex-col gap-2">
                <div
                  aria-hidden
                  className={`h-12 rounded-md border border-line ${role.className}`}
                />
                <p className="font-mono text-label uppercase">{role.role}</p>
                <p className="text-small text-muted">{role.use}</p>
              </li>
            ))}
          </ul>
        </StyleguideBlock>

        <StyleguideBlock
          title="Buttons"
          note="Forced states are drawn with data-force so every state shows without a pointer. md is 44px tall; sm is 36px."
        >
          <div className="flex flex-col gap-8">
            {buttonVariants.map(({ variant, label }) => (
              <div key={variant} className="flex flex-col gap-3">
                <p className="font-mono text-label text-muted uppercase">{label}</p>
                <div className="flex flex-wrap gap-4">
                  {buttonStates.map((state) => (
                    <StateButton key={state} variant={variant} state={state} />
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-col gap-3">
              <p className="font-mono text-label text-muted uppercase">Sizes and links</p>
              <div className="flex flex-wrap items-center gap-4">
                <Button size="sm">Small</Button>
                <Button size="sm" variant="secondary">
                  Small
                </Button>
                <ButtonLink href="/events" arrow>
                  Internal link
                </ButtonLink>
                <ButtonLink href="https://example.com" variant="secondary">
                  External link
                </ButtonLink>
              </div>
            </div>
          </div>
        </StyleguideBlock>

        <StyleguideBlock
          title="Links, tags and years"
          note="Links are always underlined. Tags are static labels. Years are data, so they are mono."
        >
          <div className="flex flex-col gap-6">
            <p className="max-w-prose text-body">
              Inline links sit in running text, like{' '}
              <TextLink href="/about">this internal one</TextLink> and{' '}
              <TextLink href="https://example.com">this external one</TextLink>, and a quiet link
              can carry an arrow:{' '}
              <TextLink href="/events" arrow>
                All events
              </TextLink>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              <Tag>{tags[0]}</Tag>
              <Tag dot>Status tag</Tag>
              <Tag tone="solid">{tags[1]}</Tag>
            </div>
            <div className="flex flex-wrap gap-3" role="group" aria-label="Sample year rail">
              {sampleYears.map((year, index) => (
                <YearChip
                  key={year}
                  year={year}
                  selected={index === 0}
                  href={`/leadership/${year}`}
                />
              ))}
            </div>
          </div>
        </StyleguideBlock>

        <StyleguideBlock
          title="Form controls"
          note="Labels sit above, hints stay visible, and an error names the problem and the way out, with an icon, never colour alone."
        >
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
            }}
            className="grid gap-x-block gap-y-6 md:grid-cols-2"
          >
            <Field label="Full name" hint="As you would like it to appear." required>
              {(control) => (
                <Input
                  name={`name-${surface}`}
                  autoComplete="off"
                  placeholder="Sample name"
                  {...control}
                />
              )}
            </Field>
            <Field
              label="Email"
              error="Enter an address like name@example.com so we can reply to you."
            >
              {(control) => (
                <Input
                  type="email"
                  name={`email-${surface}`}
                  autoComplete="off"
                  defaultValue="name@"
                  {...control}
                />
              )}
            </Field>
            <Field label="Programme">
              {(control) => (
                <Select name={`programme-${surface}`} defaultValue="" {...control}>
                  <option value="" disabled>
                    Choose one
                  </option>
                  {programmes.map((programme) => (
                    <option key={programme}>{programme}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Disabled field">
              {(control) => <Input disabled defaultValue="Not available right now" {...control} />}
            </Field>
            <Field label="Message" hint="A sentence or two is plenty." className="md:col-span-2">
              {(control) => (
                <Textarea name={`message-${surface}`} placeholder="Say hello" {...control} />
              )}
            </Field>
            <ChoiceGroup legend="Interest area" hint="Choose the one that fits best.">
              <Radio name={`interest-${surface}`} label={interests[0]} defaultChecked />
              <Radio name={`interest-${surface}`} label={interests[1]} hint="With a hint line" />
              <Radio name={`interest-${surface}`} label={interests[2]} disabled />
            </ChoiceGroup>
            <ChoiceGroup legend="Updates" error="Tick the box to agree before you send.">
              <Checkbox name={`updates-${surface}`} label="Send me updates" aria-invalid />
              <Checkbox name={`checked-${surface}`} label="A checked box" defaultChecked />
              <Checkbox name={`focus-${surface}`} label="A box showing focus" data-force="focus" />
              <Checkbox name={`off-${surface}`} label="A disabled box" disabled />
            </ChoiceGroup>
            <div className="md:col-span-2">
              <Button type="submit">Send</Button>
            </div>
          </form>
        </StyleguideBlock>

        <StyleguideBlock
          title="Cards"
          note="One shell, two layouts. Hover lifts the border and nudges the arrow; the photo eases in. Domain cards are built on this later."
        >
          <div className="grid gap-block md:grid-cols-2">
            <Card
              href="/events"
              title={sampleCards[0]?.title ?? ''}
              meta={sampleCards[0]?.meta}
              description={sampleCards[0]?.description}
              tags={<Tag dot>Sample</Tag>}
              media={
                <Photo
                  photo={cardPhoto}
                  sizes="(min-width: 768px) 40vw, 100vw"
                  aspect="landscape"
                />
              }
            />
            <Card
              href="/events"
              title={sampleCards[1]?.title ?? ''}
              meta={sampleCards[1]?.meta}
              description={sampleCards[1]?.description}
              tags={<Tag>Sample</Tag>}
              media={
                <NoPhoto ringLabel="Photo to come" aspect="landscape">
                  2026
                </NoPhoto>
              }
            />
            <Card
              layout="row"
              href="/events"
              title={sampleCards[2]?.title ?? ''}
              meta={sampleCards[2]?.meta}
              description={sampleCards[2]?.description}
              tags={<Tag>Sample</Tag>}
              media={
                <Photo
                  photo={cardPhoto}
                  sizes="(min-width: 768px) 35vw, 100vw"
                  aspect="landscape"
                  overlay="duotone"
                  className="h-full"
                />
              }
              className="md:col-span-2"
            />
            <Card
              title={sampleCards[3]?.title ?? ''}
              meta={sampleCards[3]?.meta}
              description={sampleCards[3]?.description}
              className="md:col-span-2"
            />
          </div>
        </StyleguideBlock>

        <StyleguideBlock
          title="Empty, loading and ornament"
          note="An empty state is designed, with one way forward. A skeleton keeps the size of what it stands in for. The stamp is the seal's ring."
        >
          <div className="grid gap-block md:grid-cols-2">
            <EmptyState
              title="Nothing to show for this year yet"
              description="Records for this year have not been added. If you hold some, we would like to include them."
              action={
                <ButtonLink href="/contact" variant="secondary" size="sm">
                  Get in touch
                </ButtonLink>
              }
            />
            <div className="flex flex-col gap-block">
              <div aria-busy="true" className="flex items-center gap-4">
                <Skeleton className="size-16 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-3">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
              <Divider />
              <div className="flex items-center gap-block">
                <Stamp label="Sample stamp" className="w-32">
                  2026
                </Stamp>
                <Stamp label="Sample stamp" className="w-20" />
              </div>
            </div>
          </div>
        </StyleguideBlock>
      </div>
    </Section>
  )
}
