/** First stop of every page (WCAG 2.4.1). Hidden until it has focus; it moves focus to <main>. */
export function SkipLink() {
  return (
    <a
      href="#main"
      data-surface="rust"
      onClick={(event) => {
        event.preventDefault()
        document.getElementById('main')?.focus()
      }}
      className="sr-only rounded-pill bg-primary px-6 py-3 font-display font-bold text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-gutter focus:z-toast"
    >
      Skip to content
    </a>
  )
}
