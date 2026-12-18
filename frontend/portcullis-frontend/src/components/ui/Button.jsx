const variants = {
  primary: 'bg-navy-700 text-white border-navy-700 hover:bg-navy-600',
  secondary: 'bg-surface text-ink border-line-strong hover:border-navy-300 hover:bg-surface-muted',
  danger: 'bg-block text-white border-block hover:bg-block/90',
  ghost: 'bg-transparent text-navy-700 border-transparent hover:bg-navy-50',
}

// `as` renders something else with the same look, e.g. <Button as={Link} to="/">.
export default function Button({ variant = 'secondary', className = '', type = 'button', as: Component = 'button', ...props }) {
  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium whitespace-nowrap transition duration-120 ease-portcullis active:scale-[0.98] active:duration-80 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
