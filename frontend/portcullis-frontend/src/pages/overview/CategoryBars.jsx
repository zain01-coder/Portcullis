export default function CategoryBars({ categories }) {
  const max = Math.max(1, ...categories.map((c) => c.count))
  const total = categories.reduce((sum, c) => sum + c.count, 0)

  return (
    <div className="flex flex-1 flex-col justify-between px-4 pt-4 pb-5 sm:px-5">
      <ul className="flex flex-col gap-3.5">
        {categories.map((c) => (
          <li
            key={c.name}
            className="group/cat -mx-2 grid grid-cols-[7rem_1fr_2rem] items-center gap-3 rounded-md px-2 py-1 text-sm text-ink transition-colors duration-120 ease-portcullis hover:bg-navy-50/70 sm:grid-cols-[8.5rem_1fr_2rem]"
          >
            <span className="truncate">{c.name}</span>
            <span className="h-2 rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-navy-700 transition-[width,background-color] duration-500 ease-out group-hover/cat:bg-navy-600"
                style={{ width: `${(c.count / max) * 100}%` }}
              />
            </span>
            <span className="text-right font-mono tabular-nums">{c.count}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-ink-muted">Flag and Block events only. {total} in total</p>
    </div>
  )
}
