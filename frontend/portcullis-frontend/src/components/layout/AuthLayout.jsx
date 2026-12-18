import Icon from './Icon.jsx'

// Full-screen layout without the top navigation, for sign-in and session pages:
// canvas background, the PORTCULLIS mark, and one flat white card in the middle.
export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-canvas px-4 py-10">
      <div className="flex items-center gap-3 text-navy-900">
        <Icon name="gate" className="size-6" />
        <span className="text-sm font-semibold tracking-[0.2em]">PORTCULLIS</span>
      </div>
      <main className="w-full max-w-md rounded-card border border-line bg-surface p-8">{children}</main>
    </div>
  )
}
