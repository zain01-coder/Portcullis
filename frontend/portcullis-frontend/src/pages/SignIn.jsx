import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout.jsx'
import Button from '../components/ui/Button.jsx'
import Field from '../components/ui/Field.jsx'
import FormError from '../components/ui/FormError.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import TextInput from '../components/ui/TextInput.jsx'
import { authenticate, getGateway } from '../lib/api.js'
import { isSafeNext, useAuth } from '../lib/auth.js'

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ email, password }) {
  const errors = {}
  if (email.trim() === '') errors.email = 'Enter your email address.'
  else if (!EMAIL_FORMAT.test(email.trim())) errors.email = 'Enter a valid email address, for example name@acme.example.'
  if (password === '') errors.password = 'Enter your password.'
  return errors
}

// Standalone page at /signin?next=/agents. After signing in it goes to `next` (same-site paths only), or to /.
export default function SignIn() {
  const { user, signIn } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next')
  const target = isSafeNext(next) ? next : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  // "Incorrect email or password." It never says which one is wrong.
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  // True once this form signed the user in, so the redirect goes to `next` instead of /.
  const [signedInHere, setSignedInHere] = useState(false)
  const [instance, setInstance] = useState('')

  useEffect(() => {
    let ignore = false
    getGateway().then((g) => {
      if (!ignore) setInstance(g.instance)
    })
    return () => {
      ignore = true
    }
  }, [])

  // Already signed in: someone opening /signin goes to /, a fresh sign-in goes to `next`.
  if (user) return <Navigate to={signedInHere ? target : '/'} replace />

  // Editing a field clears its error and the form error.
  const edit = (field, setter) => (event) => {
    setter(event.target.value)
    setErrors((e) => ({ ...e, [field]: undefined }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    const found = validate({ email, password })
    setErrors(found)
    setFormError('')
    const first = ['email', 'password'].find((field) => found[field])
    if (first) {
      document.getElementById(`signin-${first}`)?.focus()
      return
    }

    setBusy(true)
    const signedInUser = await authenticate({ email, password })
    if (!signedInUser) {
      setBusy(false)
      setPassword('')
      setFormError('Incorrect email or password.')
      document.getElementById('signin-password')?.focus()
      return
    }
    setSignedInHere(true)
    signIn(signedInUser)
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-ink">Sign in</h1>
      <p className="mt-2 text-sm text-ink-muted">Use your dashboard account for this PORTCULLIS instance.</p>

      <form noValidate onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <Field id="signin-email" label="Email" error={errors.email} danger>
          <TextInput
            id="signin-email"
            name="email"
            type="email"
            autoComplete="username"
            autoFocus
            value={email}
            onChange={edit('email', setEmail)}
            invalid={Boolean(errors.email)}
            danger
          />
        </Field>

        <Field id="signin-password" label="Password" error={errors.password} danger>
          <PasswordInput
            id="signin-password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={edit('password', setPassword)}
            invalid={Boolean(errors.password)}
            danger
          />
        </Field>

        <div className="mt-1 flex flex-col gap-3">
          {formError && <FormError>{formError}</FormError>}
          <Button type="submit" variant="primary" disabled={busy} aria-busy={busy} className="h-10 w-full disabled:cursor-wait disabled:opacity-100">
            {busy && <Spinner />}
            Sign in
          </Button>
          <span role="status" className="sr-only">
            {busy ? 'Signing in' : ''}
          </span>
        </div>
      </form>

      <p className="mt-8 text-sm text-ink-muted">
        Forgot your password? Ask an administrator of this instance to reset it. Accounts are created by administrators; there is no public sign-up.
      </p>

      <dl className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5 text-sm">
        <dt className="text-ink-muted">Instance</dt>
        <dd className="font-mono text-xs text-ink-muted">{instance}</dd>
      </dl>
    </AuthLayout>
  )
}
