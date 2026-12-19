import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EventsTable from '../../components/ui/EventsTable.jsx'
import Select from '../../components/ui/Select.jsx'
import { RANGES, getAgentActivity } from '../../lib/api.js'

const ACTIONS = [
  { value: 'allow', label: 'Allow' },
  { value: 'flag', label: 'Flag' },
  { value: 'block', label: 'Block' },
]
const RANGE_OPTIONS = RANGES.map((r) => ({ value: r.value, label: `Last ${r.label}` }))

export default function ActivityTab() {
  const { agent } = useOutletContext()
  const navigate = useNavigate()
  const [range, setRange] = useState('24h')
  const [shown, setShown] = useState(['flag', 'block'])
  const [events, setEvents] = useState(null)

  useEffect(() => {
    let ignore = false
    getAgentActivity(agent.id, { range }).then((e) => {
      if (!ignore) setEvents(e)
    })
    return () => {
      ignore = true
    }
  }, [agent.id, range])

  const toggle = (value) => setShown((s) => (s.includes(value) ? s.filter((v) => v !== value) : [...s, value]))
  // Same filters as this tab, so the event drawer's Previous / Next follow this list.
  const eventsSearch = new URLSearchParams({ agent: agent.id, actions: shown.join(','), ...(range === '24h' ? {} : { range }) }).toString()
  const rows = events ? events.filter((e) => shown.includes(e.action)) : []

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex h-10 items-center rounded-md border border-line bg-surface px-3 text-sm text-ink">
          Agent: {agent.name}
        </span>
        <Select label="Time range" value={range} onChange={setRange} options={RANGE_OPTIONS} className="w-48" />
        <div role="group" aria-label="Filter by action" className="flex gap-2">
          {ACTIONS.map((a) => {
            const on = shown.includes(a.value)
            return (
              <Button
                key={a.value}
                aria-pressed={on}
                onClick={() => toggle(a.value)}
                className={`h-10 ${on ? '!border-navy-700 !bg-navy-50 !text-navy-700' : ''}`}
              >
                {a.label}
              </Button>
            )
          })}
        </div>
        <Link to={`/events?${eventsSearch}`} className="ml-auto text-sm font-medium whitespace-nowrap text-navy-700 hover:underline">
          Open in Security Events
        </Link>
      </div>

      {events && (
        <Card>
          <EventsTable
            caption={`Activity for ${agent.name}`}
            events={rows}
            onRowClick={(e) => navigate(`/events/${e.id}?${eventsSearch}`)}
            empty={
              <>
                <p className="text-sm font-semibold text-ink">No events match</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {shown.length === 0
                    ? 'Select Allow, Flag or Block to show events.'
                    : 'No events for these filters in this time range. Try a longer range or another action.'}
                </p>
              </>
            }
          />
          <p className="border-t border-line px-5 py-3 text-sm text-ink-muted">
            Showing {rows.length} of {events.length} events
          </p>
        </Card>
      )}
    </div>
  )
}
