import Icon from '../layout/Icon.jsx'

export default function SearchInput({ label, value, onChange, placeholder, className = '' }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-ink-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-line-strong bg-surface pr-3 pl-10 text-sm text-ink transition duration-120 ease-portcullis placeholder:text-ink-muted hover:bg-surface-muted focus-visible:bg-surface"
      />
    </label>
  )
}
