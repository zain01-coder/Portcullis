import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/auth.js'

// Wraps every signed-in route. With no user it sends people to /signin?next=<the page they wanted>.
export default function RequireAuth() {
  const { user, signedOut } = useAuth()
  const { pathname, search } = useLocation()

  if (user) return <Outlet />

  const wanted = pathname + search
  const to = signedOut || wanted === '/' ? '/signin' : `/signin?next=${encodeURIComponent(wanted)}`
  return <Navigate to={to} replace />
}
