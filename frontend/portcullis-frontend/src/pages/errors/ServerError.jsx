import ErrorPage from '../../components/ui/ErrorPage.jsx'

// 500. `onRetry` is called by "Try again" (the error boundary passes its reset).
export default function ServerError({ onRetry }) {
  return (
    <ErrorPage
      icon="warning"
      tone="danger"
      code="500"
      title="Something went wrong"
      message="This page hit an unexpected error. Your data is not affected. Try again, or go back to the Overview."
      primary={{ label: 'Try again', onClick: onRetry }}
      secondary={{ label: 'Back to Overview', to: '/' }}
    />
  )
}
