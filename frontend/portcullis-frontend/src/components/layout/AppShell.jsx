import { Outlet, useLocation } from 'react-router-dom'
import ServerError from '../../pages/errors/ServerError.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import Topbar from './Topbar.jsx'

export default function AppShell() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-svh flex-col bg-canvas">
      <Topbar />
      <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <ErrorBoundary resetKey={pathname} fallback={({ reset }) => <ServerError onRetry={reset} />}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  )
}
