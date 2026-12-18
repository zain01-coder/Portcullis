// On/off switch. The knob slides. Pass `label` (or aria-labelledby) so screen readers know what it controls.
export default function Toggle({ checked, onChange, label, ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-120 ease-portcullis active:scale-[0.98] active:duration-80 ${
        checked ? 'bg-navy-700' : 'bg-ink-faint'
      }`}
      {...props}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 size-4 rounded-full bg-white transition-transform duration-120 ease-portcullis ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
