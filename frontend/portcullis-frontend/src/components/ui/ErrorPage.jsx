import { Link } from 'react-router-dom'
import AuthLayout from '../layout/AuthLayout.jsx'
import Icon from '../layout/Icon.jsx'
import Button from './Button.jsx'

const TONES = {
  neutral: 'bg-navy-50 text-navy-700',
  danger: 'bg-block/10 text-block',
}

// One template for every error page: icon, code, title, message, a primary button and an optional secondary one.
//
// Props:
//   icon       - name of an Icon
//   tone       - 'neutral' (default) or 'danger' (red tint on the icon)
//   code       - short code such as "404" (optional)
//   title      - heading
//   message    - text or node under the heading
//   primary    - { label, to } for a link, or { label, onClick } for a button
//   secondary  - same shape, optional
//   standalone - true shows it on the sign-in layout without the top navigation.
//                Otherwise it is centred in the content area under the navigation.
export default function ErrorPage({ icon, tone = 'neutral', code, title, message, primary, secondary, standalone = false }) {
  const action = (a, variant) =>
    a.to ? (
      <Button as={Link} to={a.to} variant={variant}>
        {a.label}
      </Button>
    ) : (
      <Button onClick={a.onClick} variant={variant}>
        {a.label}
      </Button>
    )

  const content = (
    <div className="flex flex-col items-center text-center">
      <span className={`grid size-12 place-items-center rounded-card ${TONES[tone]}`}>
        <Icon name={icon} className="size-6" />
      </span>
      {code && <p className="mt-4 font-mono text-sm text-ink-muted">{code}</p>}
      <h1 className={`${code ? 'mt-1' : 'mt-4'} text-xl font-semibold text-ink`}>{title}</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {action(primary, 'primary')}
        {secondary && action(secondary, 'secondary')}
      </div>
    </div>
  )

  if (standalone) return <AuthLayout>{content}</AuthLayout>
  return <div className="flex min-h-[calc(100svh-7rem)] items-center justify-center">{content}</div>
}
