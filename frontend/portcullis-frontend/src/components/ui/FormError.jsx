import Icon from '../layout/Icon.jsx'

// One error for the whole form (not a single field), in the same red style as field errors.
// Screen readers announce it when it appears.
export default function FormError({ children }) {
  return (
    <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-block">
      <Icon name="warning" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}
