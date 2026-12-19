// Small uppercase heading above a block of content, e.g. "DECISION" or "CONTEXT".
export default function SectionLabel({ children, className = '', ...props }) {
  return (
    <h3 className={`text-[11px] font-medium tracking-[0.05em] text-ink-muted uppercase ${className}`} {...props}>
      {children}
    </h3>
  )
}
