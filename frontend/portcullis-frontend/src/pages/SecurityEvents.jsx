import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import EventsTable from '../components/ui/EventsTable.jsx'
import SearchInput from '../components/ui/SearchInput.jsx'
import Select from '../components/ui/Select.jsx'
import TextInput from '../components/ui/TextInput.jsx'
import EventDrawer from './events/EventDrawer.jsx'
import { EVENTS_PAGE_SIZE, RANGES, getAgentOptions, getEventFilterOptions, getSecurityEvents } from '../lib/api.js'

const ACTIONS = [
  { value: 'allow', label: 'Allow' },
  { value: 'flag', label: 'Flag' },
  { value: 'block', label: 'Block' },
]
const DEFAULT_ACTIONS = ['flag', 'block']
const DEFAULT_MIN = 0.5
const DEFAULT_MAX = 1
const RANGE_OPTIONS = RANGES.map((r) => ({ value: r.value, label: `Last ${r.label}` }))
const any = (label) => (list) => [{ value: '', label }, ...list]
const SELECT_CLASS = 'min-w-40 flex-1 sm:w-56 sm:flex-none'

const toScore = (raw, fallback) => {
  const n = parseFloat(raw)
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback
}

// All filter values live in the URL: /events?agent=docs-qa-bot&actions=block&min=0.7
function readFilters(params) {
  return {
    agent: params.get('agent') ?? '',
    category: params.get('category') ?? '',
    phase: params.get('phase') ?? '',
    source: params.get('source') ?? '',
    actions: params.has('actions') ? params.get('actions').split(',').filter((a) => ACTIONS.some((x) => x.value === a)) : DEFAULT_ACTIONS,
    min: toScore(params.get('min'), DEFAULT_MIN),
    max: toScore(params.get('max'), DEFAULT_MAX),
    q: params.get('q') ?? '',
    range: RANGES.some((r) => r.value === params.get('range')) ? params.get('range') : '24h',
    page: Math.max(1, parseInt(params.get('page'), 10) || 1),
  }
}

export default function SecurityEvents() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const query = params.toString()
  const { id } = useParams()
  const navigate = useNavigate()
  const range = filters.range

  const [options, setOptions] = useState({ agents: [], categories: [], phases: [], sources: [] })
  const [result, setResult] = useState(null)
  // Raw text of the score inputs, so typing "0." does not get rewritten mid-edit.
  const [minText, setMinText] = useState(filters.min.toFixed(2))
  const [maxText, setMaxText] = useState(filters.max.toFixed(2))

  useEffect(() => {
    Promise.all([getAgentOptions(), getEventFilterOptions()]).then(([agents, o]) =>
      setOptions({ agents, categories: o.categories.map((c) => ({ value: c, label: c })), phases: o.phases, sources: o.sources.map((s) => ({ value: s, label: s })) }),
    )
  }, [])

  useEffect(() => {
    let ignore = false
    getSecurityEvents(readFilters(new URLSearchParams(query))).then((r) => {
      if (!ignore) setResult(r)
    })
    return () => {
      ignore = true
    }
  }, [query])

  // Keep the score inputs in step when the URL changes from outside (Clear filters, back button).
  // Done during render, as React recommends, instead of in an effect.
  if (toScore(minText, DEFAULT_MIN) !== filters.min) setMinText(filters.min.toFixed(2))
  if (toScore(maxText, DEFAULT_MAX) !== filters.max) setMaxText(filters.max.toFixed(2))

  // Change filters and go back to page 1. Values equal to their default are dropped from the URL.
  function update(changes) {
    const next = { ...filters, ...changes, page: changes.page ?? 1 }
    const p = new URLSearchParams()
    for (const key of ['agent', 'category', 'phase', 'source', 'q']) if (next[key]) p.set(key, next[key])
    if (next.actions.join() !== DEFAULT_ACTIONS.join()) p.set('actions', next.actions.join(','))
    if (next.range !== '24h') p.set('range', next.range)
    if (next.min !== DEFAULT_MIN) p.set('min', String(next.min))
    if (next.max !== DEFAULT_MAX) p.set('max', String(next.max))
    if (next.page > 1) p.set('page', String(next.page))
    setParams(p)
  }

  const clearFilters = () => setParams(new URLSearchParams())
  // The drawer lives at /events/:id. The query string (the filters) travels with it.
  const search = query ? `?${query}` : ''
  const toggleAction = (value) =>
    update({ actions: ACTIONS.map((a) => a.value).filter((v) => (v === value ? !filters.actions.includes(v) : filters.actions.includes(v))) })

  if (!result) return null

  const { items, total } = result
  const pages = Math.max(1, Math.ceil(total / EVENTS_PAGE_SIZE))
  const page = Math.min(filters.page, pages)
  const first = total === 0 ? 0 : (page - 1) * EVENTS_PAGE_SIZE + 1
  const last = Math.min(page * EVENTS_PAGE_SIZE, total)
  const actionLabels = ACTIONS.filter((a) => filters.actions.includes(a.value)).map((a) => a.label)
  const actionText = actionLabels.length === 0 ? 'No action selected' : actionLabels.join(' and ')
  const rangeCaption = RANGES.find((r) => r.value === range).caption
  const capitalised = rangeCaption[0].toUpperCase() + rangeCaption.slice(1)

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <PageHeader title="Security events" subtitle="Every decision the gateway made. Prompt and document text is not stored, only metadata." />

      <Card className="gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap gap-3">
          <Select label="Time range" value={range} onChange={(r) => update({ range: r })} options={RANGE_OPTIONS} className={SELECT_CLASS} />
          <Select label="Agent" value={filters.agent} onChange={(agent) => update({ agent })} options={any('All agents')(options.agents)} className={SELECT_CLASS} />
          <Select label="Category" value={filters.category} onChange={(category) => update({ category })} options={any('All categories')(options.categories)} className={SELECT_CLASS} />
          <Select label="Phase" value={filters.phase} onChange={(phase) => update({ phase })} options={any('All phases')(options.phases)} className={SELECT_CLASS} />
          <Select label="Source" value={filters.source} onChange={(source) => update({ source })} options={any('All sources')(options.sources)} className={SELECT_CLASS} />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div role="group" aria-label="Filter by action" className="flex items-center gap-2">
            <span className="mr-1 text-sm text-ink-muted">Action</span>
            {ACTIONS.map((a) => {
              const on = filters.actions.includes(a.value)
              return (
                <Button key={a.value} aria-pressed={on} onClick={() => toggleAction(a.value)} className={`h-10 ${on ? '!border-navy-700 !bg-navy-50 !text-navy-700' : ''}`}>
                  {a.label}
                </Button>
              )
            })}
          </div>
          <div role="group" aria-label="Risk score range" className="flex items-center gap-2">
            <label htmlFor="risk-min" className="text-sm text-ink-muted">
              Risk score
            </label>
            <TextInput
              id="risk-min"
              mono
              type="number"
              inputMode="decimal"
              min="0"
              max="1"
              step="0.05"
              aria-label="Minimum risk score"
              value={minText}
              onChange={(e) => {
                setMinText(e.target.value)
                update({ min: toScore(e.target.value, DEFAULT_MIN) })
              }}
              onBlur={() => setMinText(filters.min.toFixed(2))}
              className="w-24"
            />
            <span className="text-sm text-ink-muted">to</span>
            <TextInput
              id="risk-max"
              mono
              type="number"
              inputMode="decimal"
              min="0"
              max="1"
              step="0.05"
              aria-label="Maximum risk score"
              value={maxText}
              onChange={(e) => {
                setMaxText(e.target.value)
                update({ max: toScore(e.target.value, DEFAULT_MAX) })
              }}
              onBlur={() => setMaxText(filters.max.toFixed(2))}
              className="w-24"
            />
          </div>
          <SearchInput label="Search by content hash" placeholder="Search by content hash" value={filters.q} onChange={(q) => update({ q })} className="w-full font-mono sm:w-72" />
          <Button variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
        <p>
          <strong className="font-semibold text-ink">{total} events</strong> · {actionText} · {capitalised}
        </p>
        <p>Updated {result.updatedSecondsAgo} seconds ago</p>
      </div>

      <Card>
        <EventsTable
          wide
          caption="Security events"
          onRowClick={(e) => navigate(`/events/${e.id}${search}`)}
          events={items}
          empty={
            <>
              <p className="text-sm font-semibold text-ink">No events match these filters</p>
              <p className="mt-1 text-sm text-ink-muted">Try a wider risk score range or another action.</p>
              <Button className="mt-4" onClick={clearFilters}>
                Clear filters
              </Button>
            </>
          }
        />
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
          <p className="text-sm text-ink-muted">{total === 0 ? 'Showing 0 events' : `Showing ${first} to ${last} of ${total}`}</p>
          <div className="flex gap-2">
            <Button disabled={page <= 1} onClick={() => update({ page: page - 1 })}>
              Previous
            </Button>
            <Button disabled={page >= pages} onClick={() => update({ page: page + 1 })}>
              Next
            </Button>
          </div>
        </div>
      </Card>

      <EventDrawer id={id} filters={filters} onClose={() => navigate(`/events${search}`)} onOpen={(next) => navigate(`/events/${next}${search}`, { replace: true })} />
    </div>
  )
}
