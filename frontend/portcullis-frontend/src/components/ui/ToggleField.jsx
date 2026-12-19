import Toggle from './Toggle.jsx'

// A Toggle with a visible label and a hint to its right. Clicking the label flips the switch too.
export default function ToggleField({ id, label, hint, checked, onChange }) {
  return (
    <div className="flex items-start gap-4">
      {/* Wrapped because Toggle passes extra props last, so a className would replace its own. */}
      <div className="mt-0.5 flex">
        <Toggle id={id} checked={checked} onChange={onChange} aria-describedby={hint ? `${id}-hint` : undefined} />
      </div>
      <div>
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-ink">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-ink-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}
