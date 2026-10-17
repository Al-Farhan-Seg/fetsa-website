import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The design system's own names (src/styles/tokens.css). Without them tailwind-merge cannot tell
// `text-small` (a size) from `text-fg` (a colour) and would drop one when classes are merged.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'h1', 'h2', 'h3', 'lead', 'body', 'small', 'label'],
      color: [
        'surface',
        'fg',
        'muted',
        'accent',
        'spark',
        'edge',
        'line',
        'ring',
        'primary',
        'primary-hover',
        'primary-active',
        'on-primary',
      ],
      radius: ['pill'],
      shadow: ['float'],
      spacing: ['section', 'section-tight', 'gutter', 'block'],
      container: ['page'],
    },
  },
})

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
