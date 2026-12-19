// A plain colored dot plus a word. Never a tinted pill. Text color is inherited.
const tones = {
  allow: 'bg-allow',
  flag: 'bg-flag',
  block: 'bg-block',
  enforce: 'bg-navy-700',
  monitor: 'bg-ink-faint',
  disabled: 'border border-ink-faint bg-transparent',
}

export default function StatusDot({ tone, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${className}`}>
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${tones[tone]}`} />
      {children}
    </span>
  )
}
