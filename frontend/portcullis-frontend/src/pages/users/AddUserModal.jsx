import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import CopyButton from '../../components/ui/CopyButton.jsx'
import Field from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'
import TextInput from '../../components/ui/TextInput.jsx'
import { createUser } from '../../lib/api.js'
import { generatePassword } from '../../lib/password.js'

const MIN_PASSWORD_LENGTH = 12
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FIELD_ORDER = ['name', 'email', 'password']

// Returns error messages by field, e.g. { email: '...' }. Empty means the form is valid.
function validate({ name, email, password }, existingEmails) {
  const errors = {}
  if (name.trim() === '') errors.name = 'Enter the full name.'

  const cleanEmail = email.trim().toLowerCase()
  if (cleanEmail === '') errors.email = 'Enter an email address.'
  else if (!EMAIL_FORMAT.test(cleanEmail)) errors.email = 'Enter a valid email address, for example name@acme.example.'
  else if (existingEmails.includes(cleanEmail)) errors.email = 'A user with this email already exists.'

  if (password === '') errors.password = 'Enter a temporary password or generate one.'
  else if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  return errors
}

// Add user dialog. Mount it only while it is open, so closing it clears the fields.
// `existingEmails` are lowercase. `onAdded(user)` gets the new user. `onClose` runs after the close animation.
// `restoreFocusTo` is the ref of the "Add user" button on the Users page.
export default function AddUserModal({ existingEmails, onAdded, onClose, restoreFocusTo }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // A generated password is shown as plain text so the admin can share it. A typed one stays hidden.
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [closing, setClosing] = useState(false)

  const close = () => setClosing(true)

  // Editing a field clears that field's error.
  const edit = (field, setter) => (event) => {
    setter(event.target.value)
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function typePassword(event) {
    edit('password', setPassword)(event)
    setShowPassword(false)
  }

  function generate() {
    setPassword(generatePassword(16))
    setShowPassword(true)
    setErrors((e) => ({ ...e, password: undefined }))
  }

  async function handleSubmit() {
    const found = validate({ name, email, password }, existingEmails)
    setErrors(found)
    const first = FIELD_ORDER.find((field) => found[field])
    if (first) {
      document.getElementById(`add-user-${first}`)?.focus()
      return
    }
    // Placeholder: there is no backend yet, so the password goes nowhere.
    setBusy(true)
    const user = await createUser({ name: name.trim(), email: email.trim() })
    onAdded(user)
    close()
  }

  return (
    <Modal
      title="Add user"
      submitLabel="Add user"
      submitDisabled={busy}
      closing={closing}
      onClosed={onClose}
      onClose={closing ? () => {} : close}
      onSubmit={closing || busy ? () => {} : handleSubmit}
      restoreFocusTo={restoreFocusTo}
    >
      <Field id="add-user-name" label="Full name" error={errors.name} danger>
        <TextInput id="add-user-name" data-autofocus autoComplete="off" value={name} onChange={edit('name', setName)} invalid={Boolean(errors.name)} danger />
      </Field>

      <Field id="add-user-email" label="Email" error={errors.email} danger>
        <TextInput id="add-user-email" type="email" autoComplete="off" value={email} onChange={edit('email', setEmail)} invalid={Boolean(errors.email)} danger />
      </Field>

      <Field
        id="add-user-password"
        label="Temporary password"
        hint="Share it with the person directly. They are asked to change it at first sign-in."
        error={errors.password}
        danger
      >
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <TextInput
              id="add-user-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              spellCheck={false}
              mono={showPassword}
              value={password}
              onChange={typePassword}
              invalid={Boolean(errors.password)}
              danger
              className={showPassword ? 'pr-28' : ''}
            />
            {showPassword && <CopyButton value={password} label="Copy password" className="absolute top-1/2 right-1.5 -translate-y-1/2" />}
          </div>
          <Button onClick={generate} className="h-10 shrink-0">
            Generate
          </Button>
        </div>
      </Field>
    </Modal>
  )
}
