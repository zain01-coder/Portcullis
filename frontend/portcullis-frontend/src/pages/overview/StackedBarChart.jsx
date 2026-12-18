import { useState } from 'react'
import Table from '../../components/ui/Table.jsx'
import { bucketColumns } from './columns.jsx'

export function Legend() {
  return (
    <ul className="flex gap-4 text-xs text-ink-muted">
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-sm bg-navy-700" /> Block
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-2.5 rounded-sm bg-navy-300" /> Flag
      </li>
    </ul>
  )
}

// Round the top of the axis up to a tidy number, with at most ~3 gridline steps.
function axisTicks(max) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(max, 1)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => max / s <= 3) ?? magnitude * 10
  const top = Math.ceil(max / step) * step
  return Array.from({ length: top / step + 1 }, (_, i) => i * step)
}

function Tooltip({ bucket, heightPct, shift }) {
  return (
    <div
      role="tooltip"
      className={`pointer-events-none absolute left-1/2 z-10 w-28 ${shift} rounded-md bg-navy-900 px-3 py-2 text-xs text-white`}
      style={{ bottom: `calc(${heightPct}% + 8px)` }}
    >
      <p className="mb-1 font-mono text-white/60">{bucket.label}</p>
      <p className="flex items-center justify-between">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-navy-300" />Flag</span>
        <span className="font-mono tabular-nums">{bucket.flag}</span>
      </p>
      <p className="flex items-center justify-between">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-white" />Block</span>
        <span className="font-mono tabular-nums">{bucket.block}</span>
      </p>
    </div>
  )
}

// Block is dark navy, Flag is a lighter solid blue. Hover or focus a bar to see its numbers.
export default function StackedBarChart({ buckets, showTable }) {
  const [active, setActive] = useState(null)

  if (showTable) {
    return <Table caption="Flagged and blocked events by time bucket" data={buckets} getRowId={(b) => b.label} columns={bucketColumns} />
  }

  const ticks = axisTicks(Math.max(1, ...buckets.map((b) => b.block + b.flag)))
  const top = ticks[ticks.length - 1]
  const last = buckets.length - 1

  return (
    <div className="px-4 pt-4 pb-5 sm:px-5">
      <div className="relative h-52 pl-8">
        {ticks.map((t) => (
          <div key={t} className="absolute right-0 left-0 flex items-center" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="w-8 -translate-y-px pr-2 text-right font-mono text-[11px] text-ink-faint">{t}</span>
            <span className={`flex-1 border-t ${t === 0 ? 'border-line-strong' : 'border-dashed border-line'}`} />
          </div>
        ))}
        <div className="absolute inset-y-0 right-0 left-8 flex items-end" onMouseLeave={() => setActive(null)}>
          {buckets.map((b, i) => (
            <div
              key={b.label}
              tabIndex={0}
              aria-label={`${b.label}: ${b.flag} flagged, ${b.block} blocked`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`flex h-full flex-1 cursor-default justify-center transition-opacity duration-120 ease-portcullis outline-none ${
                active !== null && active !== i ? 'opacity-40' : ''
              }`}
            >
              <div className="relative flex h-full w-3/5 max-w-9 flex-col justify-end">
                {active === i && (
                  <Tooltip
                    bucket={b}
                    heightPct={((b.flag + b.block) / top) * 100}
                    // Keep the tooltip inside the card near the left and right edges.
                    shift={i === 0 ? '-translate-x-[15%]' : i === last ? '-translate-x-[85%]' : '-translate-x-1/2'}
                  />
                )}
                <div className="rounded-t-sm bg-navy-300 transition-[height] duration-500 ease-out" style={{ height: `${(b.flag / top) * 100}%` }} />
                <div className="bg-navy-700 transition-[height] duration-500 ease-out" style={{ height: `${(b.block / top) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex pl-8">
        {buckets.map((b, i) => (
          <span
            key={b.label}
            className={`flex-1 text-center font-mono text-[11px] transition-colors duration-120 ease-portcullis ${active === i ? 'text-ink' : 'text-ink-faint'}`}
          >
            {b.label}
          </span>
        ))}
      </div>
    </div>
  )
}
