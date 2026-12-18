import { Link } from 'react-router-dom'
import Icon from '../../components/layout/Icon.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import { MODES, PROVIDERS } from '../../lib/api.js'
import { formatNumber, formatRelative } from '../../lib/format.js'

const NUM = 'font-mono tabular-nums'
// Finds the nice label for a value, e.g. 'openai-compatible' -> 'OpenAI-compatible'.
function labelFor(options, value) {
  const match = options.find((option) => option.value === value)
  return match ? match.label : value
}

export const agentColumns = [
  {
    accessorKey: 'name',
    header: 'Agent',
    cell: ({ row }) => (
      <Link to={`/agents/${row.original.id}`} className="block">
        <span className="block font-medium text-navy-700 hover:underline">{row.original.name}</span>
        <span className="block font-mono text-xs text-ink-muted">{row.original.keyId}</span>
      </Link>
    ),
  },
  { accessorKey: 'provider', header: 'Provider', cell: (c) => labelFor(PROVIDERS, c.getValue()) },
  { accessorKey: 'mode', header: 'Mode', cell: (c) => <StatusDot tone={c.getValue()}>{labelFor(MODES, c.getValue())}</StatusDot> },
  { accessorKey: 'lastActivitySeconds', header: 'Last activity', cell: (c) => formatRelative(c.getValue()) },
  { accessorKey: 'flagged', header: 'Flagged 24 h', cell: (c) => formatNumber(c.getValue()), meta: { className: NUM } },
  { accessorKey: 'blocked', header: 'Blocked 24 h', cell: (c) => formatNumber(c.getValue()), meta: { className: NUM } },
  {
    id: 'open',
    header: '',
    cell: ({ row }) => (
      <Link to={`/agents/${row.original.id}`} aria-label={`Open ${row.original.name}`} className="inline-grid size-8 place-items-center rounded-md text-ink-muted hover:bg-navy-50 hover:text-ink">
        <Icon name="chevronRight" />
      </Link>
    ),
    meta: { align: 'right' },
  },
]
