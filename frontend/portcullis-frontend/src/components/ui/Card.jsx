// `divided` adds a line under the header (use it when a table sits right below).
export default function Card({ title, action, divided = false, className = '', children }) {
  return (
    <section className={`flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface ${className}`}>
      {title && (
        <header className={`flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5 ${divided ? 'border-b border-line' : ''}`}>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}
