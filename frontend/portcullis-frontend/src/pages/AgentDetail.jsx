import { useEffect, useState } from 'react'
import { Link, Outlet, useParams } from 'react-router-dom'
import Icon from '../components/layout/Icon.jsx'
import StatusDot from '../components/ui/StatusDot.jsx'
import NotFound from './errors/NotFound.jsx'
import TabNav from '../components/ui/TabNav.jsx'
import { MODES, PROVIDERS, getAgent, getGateway } from '../lib/api.js'
import { formatDate, formatRelative } from '../lib/format.js'

const TABS = [
  { label: 'Connect', to: '', end: true },
  { label: 'Policy', to: 'policy' },
  { label: 'Tool Rules', to: 'tools' },
  { label: 'Keys and Provider', to: 'keys' },
  { label: 'Activity', to: 'activity' },
]

export default function AgentDetail() {
  const { id } = useParams()
  // The agent loaded for `forId`. While that differs from the id in the address, the page is loading.
  const [loaded, setLoaded] = useState({ forId: null, agent: undefined })
  const [gateway, setGateway] = useState(null)

  useEffect(() => {
    // Ignore answers that arrive after the user has moved on to another agent.
    let ignore = false
    getAgent(id).then((a) => {
      if (!ignore) setLoaded({ forId: id, agent: a })
    })
    getGateway().then((g) => {
      if (!ignore) setGateway(g)
    })
    return () => {
      ignore = true
    }
  }, [id])

  // undefined = loading, null = not found
  const agent = loaded.forId === id ? loaded.agent : undefined

  if (agent === undefined || !gateway) return null

  if (agent === null) {
    return (
      <NotFound
        message={
          <>
            No agent has the id <span className="font-mono">{id}</span>. It may have been removed, or the link may be wrong.
          </>
        }
      />
    )
  }

  const provider = PROVIDERS.find((p) => p.value === agent.provider)?.label ?? agent.provider
  const modeLabel = MODES.find((m) => m.value === agent.mode)?.label ?? agent.mode
  const tabs = TABS.map((t) => ({ ...t, to: t.to ? `/agents/${id}/${t.to}` : `/agents/${id}` }))

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-ink-muted">
          <Link to="/agents" className="font-medium text-navy-700 hover:underline">Agents</Link>
          <Icon name="chevronRight" className="size-4" />
          <span aria-current="page">{agent.name}</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-lg font-semibold text-ink">{agent.name}</h1>
          <StatusDot tone={agent.mode} className="text-ink">{modeLabel}</StatusDot>
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          {provider} · registered {formatDate(agent.registeredAt)} · last activity {formatRelative(agent.lastActivitySeconds)}
        </p>
        <TabNav label="Agent sections" tabs={tabs} className="mt-4" />
      </div>
      <Outlet context={{ agent, gateway }} />
    </div>
  )
}
