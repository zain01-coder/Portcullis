import { useEffect, useId, useRef, useState } from 'react'

// A button that opens a small menu of actions.
//
// Props:
//   trigger    - function that receives the props to spread on your button and returns it: (props) => <button {...props}>…</button>
//   items      - [{ label, onSelect }]
//   triggerRef - optional ref for the button, so the parent can send focus back to it
//
// Arrow keys, Home and End move between items. Escape closes it and returns focus to the button.
// Clicking outside or pressing Tab closes it. It fades in with a 4px move over 120ms.
export default function Menu({ trigger, items, triggerRef }) {
  const ownRef = useRef(null)
  const buttonRef = triggerRef ?? ownRef
  const menuRef = useRef(null)
  const menuId = useId()
  const [open, setOpen] = useState(false)

  // Focus the first item when the menu opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector('[role="menuitem"]')?.focus()
  }, [open])

  // Close on a click outside the button and the menu.
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, buttonRef])

  function close(returnFocus) {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  function handleMenuKeyDown(event) {
    const entries = [...menuRef.current.querySelectorAll('[role="menuitem"]')]
    const index = entries.indexOf(document.activeElement)
    const move = { ArrowDown: (index + 1) % entries.length, ArrowUp: (index - 1 + entries.length) % entries.length, Home: 0, End: entries.length - 1 }
    if (event.key in move) {
      event.preventDefault()
      entries[move[event.key]].focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close(true)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const triggerProps = {
    ref: buttonRef,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((v) => !v),
    onKeyDown: (event) => {
      if (event.key === 'ArrowDown' && !open) {
        event.preventDefault()
        setOpen(true)
      }
    },
  }

  return (
    <div className="relative">
      {trigger(triggerProps)}
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-30 mt-1 min-w-44 animate-menu-in rounded-card border border-line bg-surface py-1 text-ink shadow-lg"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                close(false)
                item.onSelect()
              }}
              className="flex h-9 w-full cursor-pointer items-center px-3 text-left text-sm transition-colors duration-120 ease-portcullis hover:bg-surface-muted focus-visible:bg-surface-muted"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
