import { useEffect, useRef, useState } from 'react'
import Modal from './Modal.jsx'

// Small yes/no dialog for a destructive action, built on Modal.
// It plays its own closing animation, then calls onClose (the parent unmounts it then).
//
// Props:
//   title          - the question, e.g. "Deactivate Ayesha Khan?"
//   message        - one line that says what will happen
//   confirmLabel   - text on the red button
//   onConfirm      - called when the red button is pressed
//   onClose        - called after the dialog has finished closing
//   restoreFocusTo - optional ref of the element to focus after closing
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose, restoreFocusTo }) {
  const [closing, setClosing] = useState(false)
  const messageRef = useRef(null)
  const close = () => setClosing(true)

  // Modal focuses the first field, and a confirm dialog has none. Put focus on Cancel
  // (the safe choice): the last type="button" in the dialog (the X comes first, Cancel last).
  useEffect(() => {
    const buttons = messageRef.current.closest('[role="dialog"]').querySelectorAll('button[type="button"]')
    buttons[buttons.length - 1]?.focus()
  }, [])

  function confirm() {
    onConfirm()
    close()
  }

  return (
    <Modal
      title={title}
      submitLabel={confirmLabel}
      submitVariant="danger"
      closing={closing}
      onClosed={onClose}
      onClose={closing ? () => {} : close}
      onSubmit={closing ? () => {} : confirm}
      restoreFocusTo={restoreFocusTo}
    >
      <p ref={messageRef} className="text-sm text-ink-muted">{message}</p>
    </Modal>
  )
}
