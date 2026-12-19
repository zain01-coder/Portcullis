import Icon from '../layout/Icon.jsx'

// Visible label above a control, with optional hint underneath. Pass the same `id` to the control.
// `danger` shows the error in red with a warning icon (pair it with `danger` on the TextInput).
export default function Field({ id, label, hint, error, danger = false, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error && danger ? (
        <p id={`${id}-hint`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-block">
          <Icon name="warning" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : (
        (error || hint) && (
        <p id={`${id}-hint`} className={`mt-1.5 text-sm ${error ? 'font-medium text-ink' : 'text-ink-muted'}`}>
          {error || hint}
        </p>
        )
      )}
    </div>
  )
}
