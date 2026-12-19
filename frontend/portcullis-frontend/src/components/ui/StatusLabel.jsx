import Icon from '../layout/Icon.jsx'

// A status that is not a decision: an icon plus a word, in neutral colours. Never a tinted pill.
// `muted` greys out both, for states that are switched off (e.g. Disabled).
// For Allow / Flag / Block and policy modes use StatusDot instead.
export default function StatusLabel({ icon, muted = false, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${muted ? 'text-ink-muted' : 'text-ink'} ${className}`}>
      <Icon name={icon} className={`size-4 shrink-0 ${muted ? '' : 'text-navy-700'}`} />
      {children}
    </span>
  )
}
