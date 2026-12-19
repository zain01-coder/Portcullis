import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../lib/auth.js'

// Wraps every route except /setup. Until the first administrator exists, all of them go to /setup.
export default function RequireSetup() {
  const { setupComplete } = useAuth()
  return setupComplete ? <Outlet /> : <Navigate to="/setup" replace />
}
