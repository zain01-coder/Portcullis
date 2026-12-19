import { useMemo, useState } from 'react'
import { isSetupComplete } from '../../lib/api.js'
import { AuthContext } from '../../lib/auth.js'

// Keeps the signed-in user in app state (memory only, so a page reload signs you out).
// `signedOut` is true after "Sign out", so the redirect to /signin does not add a "next" page.
// `setupComplete` is false until the first administrator exists; until then every page goes to /setup.
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [signedOut, setSignedOut] = useState(false)
  const [setupComplete, setSetupComplete] = useState(isSetupComplete)

  const value = useMemo(
    () => ({
      user,
      signedOut,
      setupComplete,
      signIn: (u) => {
        setUser(u)
        setSignedOut(false)
      },
      signOut: () => {
        setUser(null)
        setSignedOut(true)
      },
      // After first-run setup: the new administrator is signed in straight away.
      finishSetup: (u) => {
        setSetupComplete(true)
        setUser(u)
        setSignedOut(false)
      },
    }),
    [user, signedOut, setupComplete],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
