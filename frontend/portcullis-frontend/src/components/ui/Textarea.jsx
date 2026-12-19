// Multi-line text. Pass the same `id` as the Field around it.
export default function Textarea({ id, invalid = false, className = '', ...props }) {
  return (
    <textarea
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={`${id}-hint`}
      className={`w-full resize-y rounded-md border bg-surface px-3 py-2 text-sm text-ink transition duration-120 ease-portcullis placeholder:text-ink-muted hover:bg-surface-muted focus-visible:bg-surface ${
        invalid ? 'border-ink' : 'border-line-strong'
      } ${className}`}
      {...props}
    />
  )
}
