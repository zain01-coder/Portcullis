import { useLayoutEffect, useRef, useState } from 'react'

// Segmented control: one option is active at a time. The active background slides between options.
// An option can set `indicatorClass` (for example 'bg-block') to colour its active background.
export default function Tabs({ label, value, onChange, options, className = '' }) {
  const buttons = useRef({})
  const [bar, setBar] = useState(null) // { left, width } of the active button
  const [ready, setReady] = useState(false) // no slide on first paint

  useLayoutEffect(() => {
    const el = buttons.current[value]
    setBar(el ? { left: el.offsetLeft, width: el.offsetWidth } : null)
    setReady(true)
  }, [value, options])

  return (
    <div role="group" aria-label={label} className={`relative inline-flex overflow-hidden rounded-md border border-line-strong bg-surface ${className}`}>
      {bar && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 ease-portcullis ${options.find((o) => o.value === value)?.indicatorClass ?? 'bg-navy-700'} ${ready ? 'transition-[left,width,background-color] duration-120' : ''}`}
          style={{ left: bar.left, width: bar.width }}
        />
      )}
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            ref={(el) => {
              buttons.current[o.value] = el
            }}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`relative h-10 cursor-pointer px-4 text-sm font-medium transition duration-120 ease-portcullis active:scale-[0.98] active:duration-80 not-first:border-l not-first:border-line-strong ${
              active ? 'text-white' : 'text-ink hover:bg-surface-muted'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
