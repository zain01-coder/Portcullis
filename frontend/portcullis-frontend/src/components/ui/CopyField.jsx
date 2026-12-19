import { useEffect, useRef, useState } from 'react'
import Icon from '../layout/Icon.jsx'
import Button from './Button.jsx'

// Read-only mono field with a Copy button. After copying, the button shows a check and "Copied" for 1.5 seconds.
// `display` shows a shortened text in the field while the full `value` is what gets copied.
// `hideLabel` keeps the label for screen readers only. `iconOnly` shows a copy icon instead of the word "Copy".
export default function CopyField({ id, label, value, display = value, hideLabel = false, iconOnly = false }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function copy() {
    navigator.clipboard?.writeText(value)
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1.5 block text-sm font-medium text-ink'}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          readOnly
          value={display}
          className="h-10 min-w-0 flex-1 rounded-md border border-line bg-surface-muted px-3 font-mono text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-600"
        />
        <Button onClick={copy} aria-label={`Copy ${label.toLowerCase()}`} className={`h-10 ${iconOnly ? (copied ? '' : 'w-10 !px-0') : 'min-w-[6.5rem]'}`}>
          {copied ? (
            <>
              <Icon name="check" />
              Copied
            </>
          ) : (
            iconOnly ? <Icon name="copy" /> : 'Copy'
          )}
        </Button>
      </div>
    </div>
  )
}
