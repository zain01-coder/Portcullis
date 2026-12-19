// Score 0..1 shown as a number plus a 10 segment meter.
export default function ScoreMeter({ score }) {
  const filled = Math.round(score * 10)
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-9 font-mono tabular-nums">{score.toFixed(2)}</span>
      <span aria-hidden="true" className="flex gap-0.5">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`h-3 w-1 rounded-[1px] ${i < filled ? 'bg-navy-700' : 'bg-line'}`} />
        ))}
      </span>
    </div>
  )
}
