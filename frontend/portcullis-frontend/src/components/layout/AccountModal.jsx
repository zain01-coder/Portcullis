import { useState } from 'react'
import Field from '../ui/Field.jsx'
import Modal from '../ui/Modal.jsx'
import TextInput from '../ui/TextInput.jsx'

const MIN_LENGTH = 12

function validate({ current, next, confirm }) {
  const errors = {}
  if (current === '') errors.current = 'Enter your current password.'
  if (next.length < MIN_LENGTH) errors.next = `Use at least ${MIN_LENGTH} characters.`
  if (confirm !== next) errors.confirm = 'The passwords do not match.'
  return errors
}

// Account dialog: name and email (read-only) and a change password form.
// Mount it only while it is open, so closing it clears the fields.
// `restoreFocusTo` is the ref of the user menu button.
export default function AccountModal({ user, restoreFocusTo, onClose }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [closing, setClosing] = useState(false)

  const close = () => setClosing(true)

  // Editing a field clears that field's error.
  const edit = (name, setter) => (event) => {
    setter(event.target.value)
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  function handleSubmit() {
    const found = validate({ current, next, confirm })
    setErrors(found)
    const first = ['current', 'next', 'confirm'].find((k) => found[k])
    if (first) {
      document.getElementById(`account-${first}`)?.focus()
      return
    }
    // Placeholder: there is no backend yet, so a valid form just closes the modal.
    close()
  }

  return (
    <Modal
      title="Account"
      submitLabel="Save password"
      closing={closing}
      onClosed={onClose}
      onClose={closing ? () => {} : close}
      onSubmit={closing ? () => {} : handleSubmit}
      restoreFocusTo={restoreFocusTo}
    >
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        <Field id="account-name" label="Name">
          <TextInput id="account-name" readOnly value={user.name} />
        </Field>
        <Field id="account-email" label="Email">
          <TextInput id="account-email" readOnly value={user.email} />
        </Field>
      </div>

      <hr className="border-line" />
      <h3 className="-mb-1 text-base font-semibold text-ink">Change password</h3>

      <Field id="account-current" label="Current password" error={errors.current} danger>
        <TextInput id="account-current" data-autofocus type="password" autoComplete="current-password" value={current} onChange={edit('current', setCurrent)} invalid={Boolean(errors.current)} danger />
      </Field>
      <Field id="account-next" label="New password" hint={`At least ${MIN_LENGTH} characters.`} error={errors.next} danger>
        <TextInput id="account-next" type="password" autoComplete="new-password" value={next} onChange={edit('next', setNext)} invalid={Boolean(errors.next)} danger />
      </Field>
      <Field id="account-confirm" label="Confirm new password" error={errors.confirm} danger>
        <TextInput id="account-confirm" type="password" autoComplete="new-password" placeholder="Re-enter the new password" value={confirm} onChange={edit('confirm', setConfirm)} invalid={Boolean(errors.confirm)} danger />
      </Field>
    </Modal>
  )
}
