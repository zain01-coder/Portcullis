import { useSearchParams } from 'react-router-dom'
import ErrorPage from '../../components/ui/ErrorPage.jsx'

// Only same-site paths are allowed as the return address, so the link cannot send people elsewhere.
const isSafePath = (p) => p.startsWith('/') && !p.startsWith('//') && !p.includes('\\')

// Standalone page at /session-expired?next=/agents/docs-qa-bot.
// "Sign in" goes to /signin and passes the same `next` on, so the user comes back to that page afterwards.
export default function SessionExpired() {
  const [params] = useSearchParams()
  const next = params.get('next') ?? ''
  const to = isSafePath(next) ? `/signin?next=${encodeURIComponent(next).replace(/%2F/g, '/')}` : '/signin'
  return (
    <ErrorPage
      standalone
      icon="clock"
      code="401"
      title="Your session expired"
      message="For your security you were signed out after a period of inactivity. Sign in again to continue where you left off."
      primary={{ label: 'Sign in', to }}
    />
  )
}
