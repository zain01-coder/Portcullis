import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/layout/Icon.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import SearchInput from '../components/ui/SearchInput.jsx'
import Select from '../components/ui/Select.jsx'
import Table from '../components/ui/Table.jsx'
import { MODES, PROVIDERS, getAgents } from '../lib/api.js'
import { agentColumns } from './agents/columns.jsx'
import KeyRevealModal from './agents/KeyRevealModal.jsx'
import RegisterAgentModal from './agents/RegisterAgentModal.jsx'

// Options for the "status" filter. The first option (empty value) means "no filter".
const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'disabled', label: 'Disabled' },
]

// The provider and mode filters get an "All ..." option at the top.
const PROVIDER_OPTIONS = [{ value: '', label: 'All providers' }, ...PROVIDERS]
const MODE_OPTIONS = [{ value: '', label: 'All modes' }, ...MODES]

// Returns true if one agent passes every filter the user has picked.
function matchesFilters(agent, filters) {
  const search = filters.search.trim().toLowerCase()

  // Search looks at the agent name and its key id.
  const matchesSearch =
    search === '' || agent.name.toLowerCase().includes(search) || agent.keyId.toLowerCase().includes(search)

  // An empty filter value means "All", so it always passes.
  const matchesProvider = filters.provider === '' || agent.provider === filters.provider
  const matchesMode = filters.mode === '' || agent.mode === filters.mode

  // "Disabled" status = mode is disabled. "Active" = anything else.
  const isDisabled = agent.mode === 'disabled'
  const matchesStatus =
    filters.status === '' || (filters.status === 'disabled' && isDisabled) || (filters.status === 'active' && !isDisabled)

  return matchesSearch && matchesProvider && matchesMode && matchesStatus
}

export default function Agents() {
  const navigate = useNavigate()
  // All agents loaded from the (fake) API. null means "still loading".
  const [agents, setAgents] = useState(null)

  // What the user typed or picked in the filter bar.
  const [search, setSearch] = useState('')
  const [provider, setProvider] = useState('')
  const [mode, setMode] = useState('')
  const [status, setStatus] = useState('')

  // Is the Register agent modal open?
  const [modalOpen, setModalOpen] = useState(false)
  // The new agent and its key, while the key reveal modal is open.
  const [reveal, setReveal] = useState(null)

  // Load the agents once, when the page first appears.
  useEffect(() => {
    getAgents().then(setAgents)
  }, [])

  // Show a blank page until the data arrives.
  if (agents === null) return null

  // Keep only the agents that match the filters.
  const filters = { search, provider, mode, status }
  const visibleAgents = agents.filter((agent) => matchesFilters(agent, filters))

  // Called by the modal after a new agent is created.
  // Closes the register modal, adds the agent, then shows its gateway key once.
  function handleRegistered(newAgent, gatewayKey) {
    setAgents([...agents, newAgent])
    setModalOpen(false)
    setReveal({ agent: newAgent, gatewayKey })
  }

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <PageHeader
        title="Agents"
        subtitle="Applications routed through this gateway. Each has its own keys, provider and policy."
        action={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Icon name="plus" />
            Register agent
          </Button>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3">
        <SearchInput label="Search agents" placeholder="Search agents" value={search} onChange={setSearch} className="w-full sm:w-72" />
        <Select label="Provider" value={provider} onChange={setProvider} options={PROVIDER_OPTIONS} className="min-w-40 flex-1 sm:w-48 sm:flex-none" />
        <Select label="Mode" value={mode} onChange={setMode} options={MODE_OPTIONS} className="min-w-40 flex-1 sm:w-48 sm:flex-none" />
        <Select label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} className="min-w-40 flex-1 sm:w-48 sm:flex-none" />
      </div>

      {/* Table, or a message when nothing matches */}
      <Card>
        {visibleAgents.length > 0 ? (
          <Table caption="Agents" columns={agentColumns} data={visibleAgents} getRowId={(agent) => agent.id} onRowClick={(agent) => navigate(`/agents/${agent.id}`)} />
        ) : (
          <p className="px-5 py-8 text-sm text-ink-muted">No agents match these filters.</p>
        )}
        <p className="border-t border-line px-5 py-3 text-sm text-ink-muted">
          Showing {visibleAgents.length} of {agents.length} agents
        </p>
      </Card>

      {/* The modal only exists while modalOpen is true */}
      {modalOpen && (
        <RegisterAgentModal
          existingNames={agents.map((agent) => agent.name)}
          onClose={() => setModalOpen(false)}
          onRegistered={handleRegistered}
        />
      )}

      {reveal && <KeyRevealModal agent={reveal.agent} gatewayKey={reveal.gatewayKey} onDone={() => setReveal(null)} />}
    </div>
  )
}
