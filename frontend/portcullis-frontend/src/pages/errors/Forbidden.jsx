import ErrorPage from '../../components/ui/ErrorPage.jsx'

// 403. Nothing shows it yet: there is only one admin role.
export default function Forbidden() {
  return (
    <ErrorPage
      icon="lock"
      code="403"
      title="You do not have access"
      message="Your account does not have permission to view this page. Ask an administrator if you need access."
      primary={{ label: 'Back to Overview', to: '/' }}
    />
  )
}
