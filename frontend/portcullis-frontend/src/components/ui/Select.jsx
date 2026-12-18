export default function Select({ id, label, value, onChange, options, className = '' }) {
  return (
    <label className={`relative inline-block ${className}`}>
      {label && <span className="sr-only">{label}</span>}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full cursor-pointer appearance-none rounded-md border border-line-strong bg-surface pr-9 pl-3 text-sm text-ink transition duration-120 ease-portcullis hover:bg-surface-muted"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 7.5 5 5 5-5" />
      </svg>
    </label>
  )
}
