/** Text-entry look shared by Input, Textarea and Select. Edges use the surface's `edge` role (3:1). */
export const controlClasses =
  'w-full rounded-md border border-edge bg-transparent px-4 text-body text-fg transition-colors dur-quick ease-out placeholder:text-muted hover:border-fg focus-visible:border-fg aria-invalid:border-spark disabled:cursor-not-allowed disabled:opacity-60'

/** The box a Checkbox or Radio draws; the real input is visually hidden and drives it as a peer. */
export const choiceBoxClasses =
  'mt-0.5 grid size-6 shrink-0 place-items-center border border-edge text-surface transition-colors dur-quick ease-out peer-hover:border-fg peer-checked:border-fg peer-checked:bg-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring peer-aria-invalid:border-spark peer-disabled:opacity-60'
