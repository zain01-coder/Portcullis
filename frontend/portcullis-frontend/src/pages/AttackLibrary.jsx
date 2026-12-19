import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import SearchInput from '../components/ui/SearchInput.jsx'
import Select from '../components/ui/Select.jsx'
import StatusLabel from '../components/ui/StatusLabel.jsx'
import Table from '../components/ui/Table.jsx'
import { LIBRARY_ORIGINS, LIBRARY_STATUSES, filterLibraryEntries, getLibraryEntries, getLibraryFilterOptions } from '../lib/api.js'
import { formatDate } from '../lib/format.js'
import AttackEntryModal from './library/AttackEntryModal.jsx'

// Icon + word for each status. Disabled entries are greyed out because they are switched off.
const STATUS_DISPLAY = {
  active: { label: 'Active', icon: 'check' },
  indexing: { label: 'Indexing', icon: 'clock' },
  disabled: { label: 'Disabled', icon: 'ban', muted: true },
}
const STATUS_OPTIONS = [{ value: '', label: 'All statuses' }, ...LIBRARY_STATUSES]
const SELECT_CLASS = 'min-w-40 flex-1 sm:w-52 sm:flex-none'

// `onEdit(entry, button)` opens the entry modal for that row.
const makeColumns = (onEdit) => [
  {
    accessorKey: 'text',
    header: 'Attack text',
    // Cut to one line; the full text is shown in the entry modal. Screen readers still get the full text.
    cell: (c) => <span className="block truncate">{c.getValue()}</span>,
    meta: { className: 'w-1/2 max-w-0' },
  },
  { accessorKey: 'type', header: 'Type' },
  { accessorKey: 'origin', header: 'Origin', cell: (c) => LIBRARY_ORIGINS[c.getValue()] ?? c.getValue(), meta: { className: '!text-ink-muted' } },
  { accessorKey: 'added', header: 'Added', cell: (c) => formatDate(c.getValue()) },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (c) => {
      const s = STATUS_DISPLAY[c.getValue()]
      return (
        <StatusLabel icon={s.icon} muted={s.muted}>
          {s.label}
        </StatusLabel>
      )
    },
  },
  {
    id: 'edit',
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <Button variant="ghost" onClick={(event) => onEdit(row.original, event.currentTarget)} className="-my-1">
        Edit<span className="sr-only">: {row.original.text}</span>
      </Button>
    ),
    meta: { align: 'right' },
  },
]

// Filters and page live in the URL: /library?type=Data%20leak&status=active&q=prompt&page=2
function readFilters(params) {
  const status = params.get('status') ?? ''
  return {
    q: params.get('q') ?? '',
    type: params.get('type') ?? '',
    status: STATUS_DISPLAY[status] ? status : '',
    page: Math.max(1, parseInt(params.get('page'), 10) || 1),
  }
}

export default function AttackLibrary() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const query = params.toString()
  const [types, setTypes] = useState([])
  // The whole library, kept here so adds and edits show in the table right away. null means "still loading".
  const [entries, setEntries] = useState(null)
  // The open entry modal: { entry: null } to add, { entry } to edit, null when closed.
  const [modal, setModal] = useState(null)
  // The button that opened the modal; focus goes back to it on close.
  const openerRef = useRef(null)

  useEffect(() => {
    let ignore = false
    Promise.all([getLibraryFilterOptions(), getLibraryEntries()]).then(([o, list]) => {
      if (ignore) return
      setTypes(o.types)
      setEntries(list)
    })
    return () => {
      ignore = true
    }
  }, [])

  const typeOptions = [{ value: '', label: 'All types' }, ...types.map((t) => ({ value: t, label: t }))]
  const result = useMemo(() => entries && filterLibraryEntries(entries, readFilters(new URLSearchParams(query))), [entries, query])
  const columns = useMemo(() => makeColumns((entry, button) => openEntry(entry, button)), [])

  function openEntry(entry, button) {
    openerRef.current = button
    setModal({ entry })
  }

  // Add: new entry goes to the top, so show page 1. Edit: replace the row in place.
  function handleSaved(saved) {
    if (modal.entry) {
      setEntries((list) => list.map((e) => (e.id === saved.id ? saved : e)))
    } else {
      setEntries((list) => [saved, ...list])
      update({ page: 1 })
    }
  }

  // Change filters and go back to page 1 (unless a page is given). Empty values are dropped from the URL.
  function update(changes) {
    const next = { ...filters, ...changes, page: changes.page ?? 1 }
    const p = new URLSearchParams()
    for (const key of ['q', 'type', 'status']) if (next[key]) p.set(key, next[key])
    if (next.page > 1) p.set('page', String(next.page))
    setParams(p)
  }

  const clearFilters = () => setParams(new URLSearchParams())

  if (!result) return null

  const { items, total, page, pageSize } = result
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <PageHeader
        title="Attack library"
        subtitle="Known attack examples the similarity detector (AI-2) compares content against. New entries are indexed before they take effect."
        action={
          <Button variant="primary" onClick={(event) => openEntry(null, event.currentTarget)} className="h-10">
            Add entry
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput label="Search attack text" placeholder="Search attack text" value={filters.q} onChange={(q) => update({ q })} className="w-full sm:w-80" />
        <Select label="Type" value={filters.type} onChange={(type) => update({ type })} options={typeOptions} className={SELECT_CLASS} />
        <Select label="Status" value={filters.status} onChange={(status) => update({ status })} options={STATUS_OPTIONS} className={SELECT_CLASS} />
        <p role="status" className="ml-auto text-sm text-ink-muted">
          {total} {total === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      <Card>
        {items.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-ink">No entries match these filters</p>
            <p className="mt-1 text-sm text-ink-muted">Try other search words, or another type or status.</p>
            <Button className="mt-4" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <Table caption="Attack library entries" columns={columns} data={items} getRowId={(e) => e.id} />
        )}
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
          <p className="text-sm text-ink-muted">{total === 0 ? 'Showing 0 entries' : `Showing ${first} to ${last} of ${total}`}</p>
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

      {modal && (
        <AttackEntryModal
          entry={modal.entry}
          entries={entries}
          types={types}
          onSaved={handleSaved}
          onClose={() => setModal(null)}
          restoreFocusTo={openerRef}
        />
      )}
    </div>
  )
}
