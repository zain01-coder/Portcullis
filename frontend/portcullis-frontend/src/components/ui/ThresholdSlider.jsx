import { useRef } from 'react'

const STEP = 0.01
const TICKS = ['0.0', '0.2', '0.4', '0.6', '0.8', '1.0']
const pct = (v) => `${v * 100}%`

// Two-handle slider on a 0..1 scale. The track is three flat sections: Allow, Flag, Block.
// It only reports raw values through onChange(kind, value); the parent clamps them (Flag below Block).
// kind is 'flag' or 'block'. Handles move with the mouse, touch, and arrow keys.
export default function ThresholdSlider({ flag, block, onChange }) {
  const trackRef = useRef(null)
  const dragging = useRef(null) // 'flag' | 'block' | null
  const handles = useRef({})

  function valueAt(clientX) {
    const rect = trackRef.current.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return
    const v = valueAt(event.clientX)
    // Move whichever handle is nearer. If they are level, pick by side.
    const kind = Math.abs(v - flag) < Math.abs(v - block) || (flag === block && v < flag) ? 'flag' : 'block'
    dragging.current = kind
    event.currentTarget.setPointerCapture(event.pointerId)
    handles.current[kind]?.focus()
    onChange(kind, v)
    event.preventDefault()
  }

  function handlePointerMove(event) {
    if (dragging.current) onChange(dragging.current, valueAt(event.clientX))
  }

  function handlePointerUp() {
    dragging.current = null
  }

  function handleKeyDown(kind, current) {
    return (event) => {
      const moves = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP, PageUp: 0.1, PageDown: -0.1 }
      let next
      if (event.key in moves) next = current + moves[event.key]
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = 1
      else return
      event.preventDefault()
      onChange(kind, next)
    }
  }

  // Keep the labels apart when the handles are close.
  const close = block - flag < 0.18
  const labelStyle = (value, shift) => ({
    left: `clamp(${shift === 'center' ? 44 : 0}px, ${pct(value)}, calc(100% - ${shift === 'center' ? 44 : 0}px))`,
    transform: shift === 'left' ? 'translateX(-100%)' : shift === 'right' ? 'translateX(0)' : 'translateX(-50%)',
  })

  const handle = (kind, value, min, max, label) => (
    <div
      key={kind}
      ref={(el) => {
        handles.current[kind] = el
      }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={value.toFixed(2)}
      onKeyDown={handleKeyDown(kind, value)}
      className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-ink bg-surface active:cursor-grabbing"
      style={{ left: pct(value) }}
    />
  )

  return (
    // Padding keeps the handles inside the card at 0 and 1.
    <div className="px-3">
      {/* Labels above the handles */}
      <div className="relative h-6 text-sm font-medium text-ink">
        <span className="absolute whitespace-nowrap" style={labelStyle(flag, close ? 'left' : 'center')}>
          Flag at {flag.toFixed(2)}
        </span>
        <span className="absolute whitespace-nowrap" style={labelStyle(block, close ? 'right' : 'center')}>
          Block at {block.toFixed(2)}
        </span>
      </div>

      {/* Track */}
      <div>
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative h-10 cursor-pointer touch-none select-none"
        >
          <div className="absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 overflow-hidden rounded-[3px]">
            <div className="bg-allow" style={{ width: pct(flag) }} />
            <div className="bg-flag" style={{ width: pct(block - flag) }} />
            <div className="flex-1 bg-block" />
          </div>
          {handle('flag', flag, 0, Math.round((block - STEP) * 100) / 100, 'Flag threshold')}
          {handle('block', block, Math.round((flag + STEP) * 100) / 100, 1, 'Block threshold')}
        </div>
        <div aria-hidden="true" className="flex justify-between font-mono text-xs text-ink-muted">
          {TICKS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
