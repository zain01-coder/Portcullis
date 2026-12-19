import { useEffect, useState } from 'react'
import { getGateway } from '../../lib/api.js'
import Icon from './Icon.jsx'

// Full-screen layout without the navigation links, for pages used before anyone can sign in (First-run setup):
// the navy bar with the brand and this instance's host, then the content centred on the page background.
export default function StandaloneLayout({ children }) {
  const [instance, setInstance] = useState('')

  useEffect(() => {
    let ignore = false
    getGateway().then((g) => {
      if (!ignore) setInstance(g.instance)
    })
    return () => {
      ignore = true
    }
  }, [])

  return (
    <div className="flex min-h-svh flex-col bg-canvas">
      <header className="bg-navy-900 text-white">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Icon name="gate" className="size-6" />
            <span className="text-sm font-semibold tracking-[0.2em]">PORTCULLIS</span>
          </div>
          {instance && (
            <p className="truncate font-mono text-xs text-white/70">
              <span className="sr-only">Instance </span>
              {instance}
            </p>
          )}
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-[560px]">{children}</div>
      </main>
    </div>
  )
}
