import { Link } from 'react-router-dom'
import StatusDot from './StatusDot.jsx'
import Table from './Table.jsx'

const PHASE_LABEL = { request: 'Request', tool_call: 'Tool call', response: 'Response' }
const ACTION_LABEL = { allow: 'Allow', flag: 'Flag', block: 'Block' }
const MONO = 'font-mono tabular-nums'

const timeCol = { accessorKey: 'time', header: 'Time', meta: { className: `${MONO} text-ink-muted` } }
const agentCol = {
  accessorKey: 'agentId',
  header: 'Agent',
  cell: ({ row }) => (
    <Link to={`/agents/${row.original.agentId}`} className="font-medium text-navy-700 hover:underline">
      {row.original.agentId}
    </Link>
  ),
}
const reasonCol = { accessorKey: 'reason', header: 'Reason', meta: { className: 'text-ink' } }

const baseColumns = [
  { accessorKey: 'phase', header: 'Phase', cell: (c) => PHASE_LABEL[c.getValue()] ?? c.getValue() },
  { accessorKey: 'source', header: 'Source' },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'score', header: 'Score', cell: (c) => c.getValue().toFixed(2), meta: { className: MONO } },
  {
    accessorKey: 'action',
    header: 'Action',
    cell: (c) => <StatusDot tone={c.getValue()}>{ACTION_LABEL[c.getValue()]}</StatusDot>,
  },
]

const defaultColumns = [timeCol, ...baseColumns]
// Wide layout for the Security Events page: adds Agent after Time and Reason at the end.
const wideColumns = [timeCol, agentCol, ...baseColumns, reasonCol]

// Reusable events table: Time, Phase, Source, Category, Score, Action.
// `wide` adds the Agent and Reason columns. Shows `empty` (a node) instead of the table when there are no rows.
export default function EventsTable({ events, caption = 'Events', empty, onRowClick, wide = false }) {
  const columns = wide ? wideColumns : defaultColumns
  if (events.length === 0) {
    return <div className="px-5 py-10 text-center">{empty}</div>
  }
  return <Table caption={caption} columns={columns} data={events} getRowId={(e) => e.id} onRowClick={onRowClick} />
}
