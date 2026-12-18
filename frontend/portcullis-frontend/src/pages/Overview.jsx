import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Select from '../components/ui/Select.jsx'
import Table from '../components/ui/Table.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import { RANGES, getAgentOptions, getOverview } from '../lib/api.js'
import { formatNumber, formatPercent } from '../lib/format.js'
import CategoryBars from './overview/CategoryBars.jsx'
import { agentColumns, eventColumns } from './overview/columns.jsx'
import StackedBarChart, { Legend } from './overview/StackedBarChart.jsx'

const TONE_BORDER = { allow: 'border-b-allow', flag: 'border-b-flag', block: 'border-b-block' }

function Stat({ label, value, note, tone }) {
  return (
    <div className={`border-b-[3px] bg-surface px-5 py-4 ${TONE_BORDER[tone] ?? 'border-b-transparent'}`}>
      <p className="text-[11px] font-medium tracking-[0.05em] text-ink-muted uppercase">{label}</p>
      <p className="mt-1 text-2xl font-medium text-ink tabular-nums">{formatNumber(value)}</p>
      <p className="mt-0.5 text-xs text-ink-muted">{note}</p>
    </div>
  )
}

export default function Overview() {
  const navigate = useNavigate()
  const [range, setRange] = useState('24h')
  const [agentId, setAgentId] = useState('')
  const [agentOptions, setAgentOptions] = useState([])
  const [data, setData] = useState(null)
  const [showTable, setShowTable] = useState(false)

  useEffect(() => {
    getAgentOptions().then((opts) => setAgentOptions([{ value: '', label: 'All agents' }, ...opts]))
  }, [])

  useEffect(() => {
    let ignore = false
    getOverview({ range, agentId }).then((d) => {
      if (!ignore) setData(d)
    })
    return () => {
      ignore = true
    }
  }, [range, agentId])

  const rangeLabel = RANGES.find((r) => r.value === range).label.toLowerCase()
  const { stats } = data ?? {}

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-ink">Overview</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Activity across {agentId ? 'the selected agent' : 'all agents'}
            {data && ` · Updated ${data.updatedSecondsAgo} seconds ago`}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <Tabs label="Time range" value={range} onChange={setRange} options={RANGES} />
          <Select label="Agent" value={agentId} onChange={setAgentId} options={agentOptions} className="min-w-40 flex-1 sm:w-48 sm:flex-none" />
        </div>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-line bg-line min-[480px]:grid-cols-2 lg:grid-cols-4">
            <Stat label="Requests inspected" value={stats.requests} note={data.caption} />
            <Stat label="Allowed" value={stats.allowed} note={`${formatPercent(stats.allowed, stats.requests)} of inspected`} tone="allow" />
            <Stat label="Flagged" value={stats.flagged} note={`${formatPercent(stats.flagged, stats.requests)} of inspected`} tone="flag" />
            <Stat label="Blocked" value={stats.blocked} note={`${formatPercent(stats.blocked, stats.requests)} of inspected`} tone="block" />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            <Card
              title={`Flagged and blocked, last ${rangeLabel}`}
              action={
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Legend />
                  <Button onClick={() => setShowTable((v) => !v)}>{showTable ? 'View as chart' : 'View as table'}</Button>
                </div>
              }
            >
              <StackedBarChart buckets={data.buckets} showTable={showTable} />
            </Card>
            <Card title="Events by attack category">
              <CategoryBars categories={data.categories} />
            </Card>
          </div>

          <div className="grid items-start gap-4 xl:grid-cols-[1.35fr_1fr]">
            <Card
              title="Latest Flag and Block events"
              divided
              action={
                <Link to="/events" className="text-sm font-medium whitespace-nowrap text-navy-700 hover:underline">
                  View all events
                </Link>
              }
            >
              <Table caption="Latest Flag and Block events" columns={eventColumns} data={data.events} getRowId={(e) => e.id} onRowClick={(e) => navigate(`/events/${e.id}`)} />
            </Card>
            <Card title="Agents" divided>
              <Table caption="Agents" columns={agentColumns} data={data.agents} getRowId={(a) => a.id} />
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
