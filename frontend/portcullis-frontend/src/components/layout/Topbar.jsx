import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { getGateway } from '../../lib/api.js'
import { useAuth } from '../../lib/auth.js'
import { navItems } from '../../lib/nav.js'
import Menu from '../ui/Menu.jsx'
import StatusDot from '../ui/StatusDot.jsx'
import AccountModal from './AccountModal.jsx'
import Icon from './Icon.jsx'

export default function Topbar() {
  const [gateway, setGateway] = useState(null)
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const userButtonRef = useRef(null)

  useEffect(() => {
    getGateway().then(setGateway)
  }, [])

  return (
    <>
    <header className="sticky top-0 z-20 bg-navy-900 text-white">
      <div className="flex h-14 items-stretch justify-between px-4 sm:px-6">
        <div className="flex items-stretch gap-4 lg:gap-8">
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((v) => !v)}
            className="-ml-2 grid w-10 cursor-pointer place-items-center rounded-md transition duration-120 ease-portcullis hover:bg-white/10 active:scale-[0.98] active:duration-80 lg:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <Icon name="gate" className="size-6" />
            <span className="text-sm font-semibold tracking-[0.2em]">PORTCULLIS</span>
          </div>
          <nav aria-label="Main" className="hidden items-stretch lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center border-b-2 px-4 text-sm font-medium transition duration-120 ease-portcullis ${
                    isActive
                      ? 'border-white bg-white/10 text-white'
                      : 'border-transparent text-white/70 hover:border-white/30 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {gateway && (
            <div className="hidden flex-col items-end gap-0.5 sm:flex">
              <span className="hidden font-mono text-[11px] text-white/70 xl:block">{gateway.instance}</span>
              <StatusDot tone="allow" className="!text-xs !font-normal">
                Gateway {gateway.status}
              </StatusDot>
            </div>
          )}
          {user && (
            <Menu
              triggerRef={userButtonRef}
              items={[
                { label: 'Account', onSelect: () => setAccountOpen(true) },
                { label: 'Sign out', onSelect: signOut },
              ]}
              trigger={(props) => (
                <button
                  type="button"
                  aria-label={user.name}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition duration-120 ease-portcullis hover:bg-white/10 active:scale-[0.98] active:duration-80"
                  {...props}
                >
                  <span className="grid size-8 place-items-center rounded-full bg-white/15 text-xs font-medium">{user.initials}</span>
                  <span className="hidden md:inline">{user.name}</span>
                  <Icon name="chevron" className="size-[18px] text-white/70" />
                </button>
              )}
            />
          )}
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-white/10 px-2 py-2 lg:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center rounded-md px-3 py-3 text-sm font-medium transition duration-120 ease-portcullis ${
                  isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {gateway && (
            <div className="px-3 pt-3 pb-2 sm:hidden">
              <StatusDot tone="allow" className="!text-xs !font-normal">
                Gateway {gateway.status}
              </StatusDot>
            </div>
          )}
        </nav>
      )}
    </header>
    {accountOpen && user && <AccountModal user={user} restoreFocusTo={userButtonRef} onClose={() => setAccountOpen(false)} />}
    </>
  )
}
