// Small loading spinner. Inherits the text colour. Stops spinning when reduced motion is on.
export default function Spinner({ className = 'size-4' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`animate-spin motion-reduce:animate-none ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" className="opacity-30" />
      <path d="M21 12a9 9 0 0 0-9-9" />
    </svg>
  )
}
