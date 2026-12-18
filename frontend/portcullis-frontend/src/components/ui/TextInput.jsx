// `mono` for URLs, keys and IDs. `invalid` darkens the border and sets aria-invalid; with `danger` it turns red.
// A `readOnly` input gets the grey display style.
export default function TextInput({ id, mono = false, invalid = false, danger = false, className = '', ...props }) {
  return (
    <input
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={`${id}-hint`}
      className={`h-10 w-full rounded-md border bg-surface px-3 text-sm text-ink transition duration-120 ease-portcullis placeholder:text-ink-muted hover:bg-surface-muted focus-visible:bg-surface ${
        invalid ? (danger ? 'border-block' : 'border-ink') : 'border-line-strong'
      } read-only:border-line read-only:bg-surface-muted ${mono ? 'font-mono' : ''} ${className}`}
      {...props}
    />
  )
}
