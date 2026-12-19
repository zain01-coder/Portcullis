import { useEffect, useId, useRef, useState } from 'react'
import Icon from '../layout/Icon.jsx'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// A panel that slides in from the right over the page.
//
// Props:
//   open           - true shows it, false slides it out and then removes it
//   title          - heading; subtitle - small text under it (optional)
//   onClose        - called by the X button, the Escape key and the dark background (the parent sets open to false)
//   closeOnEscape  - set false while something else (a confirm dialog) is open on top
//   onSubmit       - if given, the panel is a form and Enter / a submit button calls it
//   footer         - buttons, pinned to the bottom. The body scrolls; header and footer stay put.
//   restoreFocusTo - element to focus when it closes (defaults to whatever had focus when it opened).
//                    Can also be a function that returns the element, called when the drawer has finished closing.
//   children       - the body
//
// Focus moves into the drawer when it opens, Tab stays inside it, and focus goes back when it closes.
export default function Drawer({ open, title, subtitle, onClose, closeOnEscape = true, onSubmit, footer, restoreFocusTo, children }) {
  const titleId = useId()
  const panelRef = useRef(null)
  const opener = useRef(null)
  const [mounted, setMounted] = useState(open)

  useEffect(() => {
    // Intentional: mount the panel when `open` turns true. Costs one extra render on open, nothing else.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setMounted(true)
  }, [open])

  // On open: remember what had focus, then move focus to the first field (or the panel itself).
  useEffect(() => {
    if (!mounted) return
    opener.current = (typeof restoreFocusTo !== 'function' && restoreFocusTo) || document.activeElement
    const panel = panelRef.current
    ;(panel.querySelector('[data-autofocus], input, select, textarea') ?? panel).focus()
    // Runs once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted])

  useEffect(() => {
    if (!mounted || !open || !closeOnEscape) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mounted, open, closeOnEscape, onClose])

  if (!mounted) return null

  // Keep Tab and Shift+Tab inside the drawer.
  function trapFocus(event) {
    if (event.key !== 'Tab') return
    const items = [...panelRef.current.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) {
      event.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // After the slide-out ends, remove the drawer and give focus back.
  function handleAnimationEnd(event) {
    if (event.target !== event.currentTarget || open) return
    setMounted(false)
    const target = (typeof restoreFocusTo === 'function' ? restoreFocusTo() : null) ?? opener.current
    if (target?.isConnected) target.focus()
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit()
  }

  const Panel = onSubmit ? 'form' : 'div'

  return (
    <div className="fixed inset-0 z-30">
      <div aria-hidden="true" onClick={onClose} className={`fixed inset-0 bg-ink/60 ${open ? 'animate-scrim-in' : 'animate-scrim-out'}`} />

      <Panel
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        noValidate={onSubmit ? true : undefined}
        onSubmit={onSubmit ? handleSubmit : undefined}
        onKeyDown={trapFocus}
        onAnimationEnd={handleAnimationEnd}
        className={`fixed inset-y-0 right-0 flex w-[520px] max-w-full flex-col bg-surface shadow-xl outline-none ${open ? 'animate-drawer-in' : 'animate-drawer-out'}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mt-1 -mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-ink transition duration-120 ease-portcullis hover:bg-surface-muted active:scale-[0.98] active:duration-80"
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && <footer className="flex items-center gap-3 border-t border-line px-6 py-4">{footer}</footer>}
      </Panel>
    </div>
  )
}
