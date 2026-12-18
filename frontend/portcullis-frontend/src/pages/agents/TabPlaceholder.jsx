// Empty placeholder for tabs that are not built yet.
export default function TabPlaceholder({ name }) {
  return (
    <div className="rounded-card border border-line bg-surface px-5 py-10">
      <h2 className="text-sm font-semibold text-ink">{name}</h2>
      <p className="mt-1 text-sm text-ink-muted">This tab is not built yet.</p>
    </div>
  )
}
