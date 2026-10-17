import type { ReactNode } from 'react'

interface StyleguideBlockProps {
  title: string
  note?: string
  children: ReactNode
}

/** A labelled group on the style guide: an h3, a one-line note, then the specimens. */
export function StyleguideBlock({ title, note, children }: StyleguideBlockProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-h3">{title}</h3>
        {note && <p className="max-w-prose text-small text-muted">{note}</p>}
      </div>
      {children}
    </div>
  )
}
