import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import StandaloneLayout from '../components/layout/StandaloneLayout.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Field from '../components/ui/Field.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import RequirementList from '../components/ui/RequirementList.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import TextInput from '../components/ui/TextInput.jsx'
import { completeSetup } from '../lib/api.js'
import { useAuth } from '../lib/auth.js'

const MIN_PASSWORD_LENGTH = 12
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FIELD_ORDER = ['name', 'email', 'password', 'confirm']
const REQUIREMENTS_ID = 'setup-requirements'

// Returns error messages by field. Empty means the form is valid.
function validate({ name, email, password, confirm }) {
  const errors = {}
  if (name.trim() === '') errors.name = 'Enter your full name.'
  if (email.trim() === '') errors.email = 'Enter your email address.'
  else if (!EMAIL_FORMAT.test(email.trim())) errors.email = 'Enter a valid email address, for example name@acme.example.'
  if (password === '') errors.password = 'Enter a password.'
  else if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  if (confirm === '') errors.confirm = 'Re-enter the password.'
  else if (confirm !== password) errors.confirm = 'The passwords do not match.'
  return errors
}

// Standalone page at /setup. Only reachable while no account exists (setupComplete is false);
// afterwards it sends people to /signin. Submitting creates the first administrator, signs them in and opens /agents.
export default function Setup() {
  const { setupComplete, finishSetup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  // True once this form finished setup, so the redirect goes to /agents instead of /signin.
  const [doneHere, setDoneHere] = useState(false)

  if (setupComplete) return <Navigate to={doneHere ? '/agents' : '/signin'} replace />

  const values = { name, email, password, confirm }
  const ready = Object.keys(validate(values)).length === 0
  const requirements = [
    { label: `${MIN_PASSWORD_LENGTH} or more characters`, met: password.length >= MIN_PASSWORD_LENGTH },
    { label: 'both passwords match', met: password !== '' && password === confirm },
  ]

  // Editing a field clears its error.
  const edit = (field, setter) => (event) => {
    setter(event.target.value)
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    const found = validate(values)
    setErrors(found)
    const first = FIELD_ORDER.find((field) => found[field])
    if (first) {
      document.getElementById(`setup-${first}`)?.focus()
      return
    }

    setBusy(true)
    const admin = await completeSetup({ name, email })
    setDoneHere(true)
    finishSetup(admin)
  }

  const describedBy = (id) => `${id}-hint ${REQUIREMENTS_ID}`

  return (
    <StandaloneLayout>
      <Card className="px-6 py-8 sm:px-10 sm:py-10">
        <p className="self-start rounded-card border border-navy-100 bg-navy-50 px-2 py-1 text-[11px] font-medium tracking-[0.05em] text-navy-700 uppercase">
          First-run setup
        </p>
        <h1 className="mt-4 text-2xl font-semibold text-ink">Create the first administrator</h1>
        <p className="mt-2 text-sm text-ink-muted">
          No accounts exist on this instance yet. This account will register agents and manage policies. This page is unavailable once the
          first account exists.
        </p>

        <form noValidate onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <Field id="setup-name" label="Full name" error={errors.name} danger>
            <TextInput
              id="setup-name"
              name="name"
              autoComplete="name"
              autoFocus
              value={name}
              onChange={edit('name', setName)}
              invalid={Boolean(errors.name)}
              danger
            />
          </Field>

          <Field id="setup-email" label="Email" error={errors.email} danger>
            <TextInput
              id="setup-email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={edit('email', setEmail)}
              invalid={Boolean(errors.email)}
              danger
            />
          </Field>

          <Field id="setup-password" label="Password" error={errors.password} danger>
            <PasswordInput
              id="setup-password"
              name="password"
              autoComplete="new-password"
              aria-describedby={describedBy('setup-password')}
              value={password}
              onChange={edit('password', setPassword)}
              invalid={Boolean(errors.password)}
              danger
            />
          </Field>

          <Field id="setup-confirm" label="Confirm password" error={errors.confirm} danger>
            <PasswordInput
              id="setup-confirm"
              name="confirm"
              autoComplete="new-password"
              placeholder="Re-enter the password"
              aria-describedby={describedBy('setup-confirm')}
              value={confirm}
              onChange={edit('confirm', setConfirm)}
              invalid={Boolean(errors.confirm)}
              danger
            />
          </Field>

          <RequirementList id={REQUIREMENTS_ID} label="Password requirements" items={requirements} />

          <div className="mt-1">
            <Button
              type="submit"
              variant="primary"
              disabled={!ready || busy}
              aria-busy={busy}
              className={`h-10 w-full ${busy ? 'disabled:cursor-wait disabled:opacity-100' : ''}`}
            >
              {busy && <Spinner />}
              Create administrator
            </Button>
            <span role="status" className="sr-only">
              {busy ? 'Creating administrator' : ''}
            </span>
          </div>
        </form>

        <p className="mt-8 border-t border-line pt-5 text-sm text-ink-muted">
          Passwords are stored only as hashes. Next you will register your first agent.
        </p>
      </Card>
    </StandaloneLayout>
  )
}
