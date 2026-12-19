import Icon from '../layout/Icon.jsx'

// A quiet note that explains a rule on the page. Info icon plus text, no colour.
export default function InfoNote({ children, className = '' }) {
  return (
    <p className={`flex items-center gap-3 rounded-card border border-line bg-surface-muted px-4 py-4 text-sm text-ink-muted sm:px-5 ${className}`}>
      <Icon name="info" className="size-[18px] shrink-0" />
      {children}
    </p>
  )
}
