import { useEffect, useId, useRef } from 'react'
import Icon from '../layout/Icon.jsx'
import Button from './Button.jsx'

// A reusable dialog that opens over the page.
//
// Props:
//   title        - big heading
//   description  - small text under the heading (optional)
//   onClose      - called for Cancel, the X button, the dark background and the Escape key
//   onSubmit     - called when the form is submitted (button click or Enter key)
//   submitLabel  - text on the main button
//   submitVariant - Button variant of the main button ('primary' or 'danger')
//   cancelLabel  - text on the cancel button
//   children     - the form fields
//   dismissible  - false removes the X and Cancel buttons and stops Escape and the dark background from closing it
//   submitDisabled - disables the main button
//   icon         - optional node shown left of the heading
//   restoreFocusTo - ref of the element to focus when it closes (defaults to whatever had focus when it opened)
//   closing      - true plays the closing animation; onClosed is called when it ends (the parent then unmounts the modal)
//   onClosed     - see closing
export default function Modal({
  title,
  description,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  submitVariant = 'primary',
  submitDisabled = false,
  cancelLabel = 'Cancel',
  dismissible = true,
  icon,
  restoreFocusTo,
  closing = false,
  onClosed,
  children,
}) {
  const titleId = useId() // links the heading to the dialog for screen readers
  const panelRef = useRef(null) // points at the white panel

  // When the modal opens: focus the first field. When it closes: give focus back
  // to the button that opened it. The empty [] means "run once".
  useEffect(() => {
    const buttonThatOpenedModal = document.activeElement
    panelRef.current.querySelector('[data-autofocus], input, select')?.focus()

    // Intentional: read the ref when the modal closes, so focus goes to whatever it points at by then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return () => (restoreFocusTo?.current ?? buttonThatOpenedModal)?.focus()
  }, [restoreFocusTo])

  // Close when the Escape key is pressed.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && dismissible) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, dismissible])

  function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    onSubmit()
  }

  return (
    <div className={`fixed inset-0 z-30 grid place-items-center overflow-y-auto p-4 ${closing ? 'pointer-events-none' : ''}`}>
      {/* Dark background. Clicking it closes the modal. */}
      <div aria-hidden="true" onClick={dismissible ? onClose : undefined} className={`fixed inset-0 bg-ink/60 ${closing ? 'animate-scrim-out-fast' : 'animate-scrim-in'}`} />

      {/* White panel */}
      <form
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={handleSubmit}
        onAnimationEnd={(event) => closing && event.target === event.currentTarget && onClosed?.()}
        className={`relative my-auto w-full max-w-[600px] rounded-modal bg-surface p-7 shadow-xl ${closing ? 'animate-modal-out' : 'animate-modal-in'}`}
      >
        {/* Title row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {icon}
            <div>
              <h2 id={titleId} className="text-xl font-semibold text-ink">
                {title}
              </h2>
              {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
            </div>
          </div>
          {dismissible && (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-mt-1 -mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-md text-ink transition duration-120 ease-portcullis hover:bg-surface-muted active:scale-[0.98] active:duration-80"
            >
              <Icon name="close" />
            </button>
          )}
        </div>

        {/* Form fields */}
        <div className="mt-6 flex flex-col gap-5">{children}</div>

        {/* Buttons */}
        <div className="mt-7 flex justify-end gap-3">
          {dismissible && <Button onClick={onClose}>{cancelLabel}</Button>}
          <Button variant={submitVariant} type="submit" disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  )
}
