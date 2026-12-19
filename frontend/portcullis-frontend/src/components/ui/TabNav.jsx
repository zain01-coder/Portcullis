import { NavLink } from 'react-router-dom'

// Underline tabs where every tab is a real link (its own route).
// `end` on a tab means it is active only on its exact path (used for the first tab).
// The grey baseline is drawn on the wrapper, under the tabs, so the tab row itself never overflows vertically.
export default function TabNav({ label, tabs, className = '' }) {
  return (
    <div className={`relative after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line ${className}`}>
      <nav aria-label={label} className="relative z-10 flex gap-6 overflow-x-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `border-b-2 py-3 text-sm whitespace-nowrap transition duration-120 ease-portcullis focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-600 ${
                isActive
                  ? 'border-navy-700 font-semibold text-navy-700'
                  : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
