import { Link } from 'react-router-dom'
import StatusDot from '../../components/ui/StatusDot.jsx'
import { formatNumber } from '../../lib/format.js'
import ScoreMeter from './ScoreMeter.jsx'

const NUM = 'font-mono tabular-nums'
const MODE_LABEL = { enforce: 'Enforce', monitor: 'Monitor', disabled: 'Disabled' }
const ACTION_LABEL = { flag: 'Flag', block: 'Block' }

const abbr = (short, full) => () => (
  <abbr title={full} className="no-underline">
    {short}
  </abbr>
)

export const agentColumns = [
  {
    accessorKey: 'name',
    header: 'Agent',
    cell: ({ row }) => (
      <Link to={`/agents/${row.original.id}`} className="font-medium text-navy-700 hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { accessorKey: 'requests', header: abbr('Req', 'Requests'), cell: (c) => formatNumber(c.getValue()), meta: { align: 'right', className: NUM } },
  { accessorKey: 'flagged', header: abbr('Flg', 'Flagged'), meta: { align: 'right', className: NUM } },
  { accessorKey: 'blocked', header: abbr('Blk', 'Blocked'), meta: { align: 'right', className: NUM } },
  {
    accessorKey: 'mode',
    header: 'Mode',
    cell: (c) => <StatusDot tone={c.getValue()}>{MODE_LABEL[c.getValue()]}</StatusDot>,
    meta: { className: 'pl-6' },
  },
]

export const eventColumns = [
  { accessorKey: 'time', header: 'Time', meta: { className: `${NUM} text-ink-muted` } },
  { accessorKey: 'agentName', header: 'Agent', meta: { className: 'font-medium' } },
  { accessorKey: 'category', header: 'Category' },
  { accessorKey: 'score', header: 'Score', cell: (c) => <ScoreMeter score={c.getValue()} /> },
  {
    accessorKey: 'action',
    header: 'Action',
    cell: (c) => <StatusDot tone={c.getValue()}>{ACTION_LABEL[c.getValue()]}</StatusDot>,
  },
]

export const bucketColumns = [
  { accessorKey: 'label', header: 'Period', meta: { className: 'font-mono' } },
  { accessorKey: 'flag', header: 'Flagged', meta: { align: 'right', className: NUM } },
  { accessorKey: 'block', header: 'Blocked', meta: { align: 'right', className: NUM } },
]
