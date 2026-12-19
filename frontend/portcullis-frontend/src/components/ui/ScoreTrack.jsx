const pct = (v) => `${v * 100}%`
const FILL = { allow: 'bg-allow', flag: 'bg-flag', block: 'bg-block' }

// Read-only score bar on a 0..1 scale: the bar fills up to the score, with a tick at each threshold.
// Same scale and thresholds as the Policy tab slider, but no handles and nothing to drag.
// `tone` is the decision (allow | flag | block) and sets the fill colour.
export default function ScoreTrack({ score, flag, block, tone }) {
  // Keep the two labels apart when the thresholds are close together.
  const close = block - flag < 0.2
  const label = (value, name, side) => (
    <span
      className="absolute top-0 whitespace-nowrap"
      style={{ left: pct(value), transform: `translateX(${side === 'left' ? '-100%' : side === 'right' ? '0' : '-50%'})` }}
    >
      {name} {value.toFixed(2)}
    </span>
  )

  return (
    <div role="img" aria-label={`Score ${score.toFixed(2)}. Flag threshold ${flag.toFixed(2)}, Block threshold ${block.toFixed(2)}.`} className="w-full">
      <div className="relative h-4">
        <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-[3px] bg-line">
          <div className={`h-full ${FILL[tone]}`} style={{ width: pct(score) }} />
        </div>
        {[flag, block].map((v) => (
          <span key={v} className="absolute top-0 h-4 w-0.5 -translate-x-1/2 bg-ink" style={{ left: pct(v) }} />
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-1 h-5 text-xs text-ink-muted">
        {label(flag, 'Flag', close ? 'left' : 'center')}
        {label(block, 'Block', close ? 'right' : 'center')}
      </div>
    </div>
  )
}
