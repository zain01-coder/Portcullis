import { useNavigate } from 'react-router-dom'
import ErrorPage from '../../components/ui/ErrorPage.jsx'

// 404. `message` can be replaced, e.g. when an agent id does not exist.
export default function NotFound({ message = 'The page you are looking for does not exist or has moved.' }) {
  const navigate = useNavigate()
  // react-router keeps the position in history.state.idx. At 0 there is nothing to go back to inside the app.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))
  return <ErrorPage icon="search" code="404" title="Page not found" message={message} primary={{ label: 'Back to Overview', to: '/' }} secondary={{ label: 'Go back', onClick: goBack }} />
}
