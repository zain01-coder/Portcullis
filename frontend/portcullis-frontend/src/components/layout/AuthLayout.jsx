import Icon from './Icon.jsx'

const POINTS = [
  { icon: 'pulse', text: 'Every request, response and tool call passes through the gateway before it can cause harm.' },
  { icon: 'check', text: 'Each decision is Allow, Flag or Block, according to the policy set for that agent.' },
  { icon: 'lock', text: 'Runs inside your own infrastructure. Prompts and documents stay on your network.' },
]

function Brand({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Icon name="gate" className="size-7" />
      <span className="text-base font-semibold tracking-[0.2em]">PORTCULLIS</span>
    </div>
  )
}

// Full-screen layout without the top navigation, for Sign in and Session expired:
// a flat navy brand panel on the left (hidden on small screens) and the page content on the right.
export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-svh bg-surface lg:grid-cols-[1.12fr_1fr]">
      <aside aria-label="About PORTCULLIS" className="hidden flex-col justify-between gap-12 bg-navy-900 px-12 py-14 text-white lg:flex xl:px-16">
        <Brand className="[&>svg]:text-navy-300" />

        <div className="max-w-xl">
          <p className="text-3xl leading-tight font-semibold tracking-[-0.01em]">Runtime security for LLM applications and AI agents.</p>
          <ul className="mt-9 flex flex-col gap-6">
            {POINTS.map((point) => (
              <li key={point.icon} className="flex gap-4 text-base leading-relaxed text-white/85">
                <Icon name={point.icon} className="mt-1 size-[18px] shrink-0 text-navy-300" />
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="max-w-xl text-xs leading-relaxed text-white/60">
          Department of Computer Science, University of Management and Technology. Open-source research prototype.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[400px]">
          <Brand className="mb-10 text-navy-900 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  )
}
