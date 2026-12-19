import { useEffect, useRef, useState } from 'react'
import Icon from '../layout/Icon.jsx'
import Button from './Button.jsx'

// Small copy button: a copy icon, then a check and "Copied" for 1.5 seconds after a click.
// `label` is read by screen readers, e.g. "Copy password".
export default function CopyButton({ value, label = 'Copy', className = '' }) {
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
    <>
      <Button variant="ghost" onClick={copy} aria-label={label} title={copied ? undefined : label} className={`h-7 gap-1.5 !px-2 ${className}`}>
        <Icon name={copied ? 'check' : 'copy'} className="size-4" />
        {copied && 'Copied'}
      </Button>
      {/* Tells screen reader users the copy worked. */}
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </>
  )
}
