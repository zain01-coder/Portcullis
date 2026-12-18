import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import CopyField from '../../components/ui/CopyField.jsx'
import DefinitionList from '../../components/ui/DefinitionList.jsx'
import Drawer from '../../components/ui/Drawer.jsx'
import ScoreTrack from '../../components/ui/ScoreTrack.jsx'
import SectionLabel from '../../components/ui/SectionLabel.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import { getEventDetail } from '../../lib/api.js'

const ACTION_LABEL = { allow: 'Allow', flag: 'Flag', block: 'Block' }
const PHASE_LABEL = { request: 'Request', tool_call: 'Tool call', response: 'Response' }
const MODE_LABEL = { enforce: 'Enforce', monitor: 'Monitor', disabled: 'Disabled' }

// "9f2c41ab7e03d8c5…b17e41a": the full hash is what gets copied.
const shortHash = (h) => `${h.slice(0, 16)}…${h.slice(-7)}`

// Event detail drawer, driven by the route /events/:id.
//   id       - the event id from the URL, or undefined when the drawer is closed
//   filters  - the list filters (from the URL), so Previous / Next follow the same list
//   onClose  - go back to /events with the filters kept
//   onOpen   - go to another event (replaces the history entry)
// The last event stays rendered while the drawer slides out.
export default function EventDrawer({ id, filters, onClose, onOpen }) {
  const [shownId, setShownId] = useState(id)
  const [state, setState] = useState(null) // { id, result }, result is null when the event does not exist
  const idRef = useRef(shownId)
  const filtersKey = JSON.stringify(filters)

  if (id && id !== shownId) setShownId(id)

  useEffect(() => {
    idRef.current = shownId
    if (!shownId) return
    let ignore = false
    getEventDetail(shownId, JSON.parse(filtersKey)).then((result) => {
      if (!ignore) setState({ id: shownId, result })
    })
    return () => {
      ignore = true
    }
  }, [shownId, filtersKey])

  // If the focused Previous / Next button just became disabled, keep focus inside the drawer.
  useEffect(() => {
    if (state && !document.querySelector('[role="dialog"]')?.contains(document.activeElement)) {
      document.querySelector('[role="dialog"]')?.focus()
    }
  }, [state])

  if (!state) return null
  const { result } = state
  const open = Boolean(id)
  // Back to the clicked row once the drawer has closed (the row exists when the Events list is behind it).
  const restoreFocusTo = () => document.querySelector(`[data-row-id="${CSS.escape(idRef.current)}"]`)

  if (!result) {
    return (
      <Drawer open={open} title="Event not found" onClose={onClose} restoreFocusTo={restoreFocusTo}>
        <p className="text-sm text-ink">No event has the id {state.id}. It may be outside your retention period, or the link may be wrong.</p>
        <Link to="/events" onClick={onClose} className="mt-3 inline-block text-sm font-medium text-navy-700 hover:underline">
          Back to Security events
        </Link>
      </Drawer>
    )
  }

  const { event: e, detail: d, prevId, nextId } = result
  const when = e.hoursAgo < 24 ? `Today, ${e.time}` : e.time

  return (
    <Drawer
      open={open}
      onClose={onClose}
      restoreFocusTo={restoreFocusTo}
      title={
        <span className="flex flex-wrap items-center gap-3">
          <span className="font-mono">Event {e.id}</span>
          <StatusDot tone={e.action} className="text-sm">
            {ACTION_LABEL[e.action]}
          </StatusDot>
        </span>
      }
      subtitle={`${when} · ${e.agentId}`}
      footer={
        <>
          <Button disabled={!prevId} onClick={() => onOpen(prevId)}>
            Previous event
          </Button>
          <Button disabled={!nextId} onClick={() => onOpen(nextId)} className="ml-auto">
            Next event
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <section aria-label="Decision">
          <SectionLabel>Decision</SectionLabel>
          <div className="mt-2 flex items-start gap-5">
            <p className="font-mono text-3xl leading-none tabular-nums text-ink">{e.score.toFixed(2)}</p>
            <ScoreTrack score={e.score} flag={d.thresholds.flag} block={d.thresholds.block} tone={e.action} />
          </div>
          <p className="mt-3 text-sm text-ink-muted">{d.explanation}</p>
        </section>

        <section aria-label="Detector contributions">
          <SectionLabel>Detector contributions</SectionLabel>
          <ul className="mt-2 divide-y divide-line rounded-card border border-line">
            {d.detectors.map((det) => (
              <li key={det.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{det.id === 'Rule' || det.id === 'Leak' ? det.name : `${det.id} ${det.name}`}</p>
                  <p className="text-sm text-ink-muted">{det.note}</p>
                </div>
                <span className="font-mono text-sm tabular-nums text-ink">{det.score !== null ? det.score.toFixed(2) : (det.value ?? 'n/a')}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Context">
          <SectionLabel>Context</SectionLabel>
          <div className="mt-2">
            <DefinitionList
              items={[
                {
                  label: 'Agent',
                  value: (
                    <Link to={`/agents/${e.agentId}`} className="font-medium text-navy-700 hover:underline">
                      {e.agentId}
                    </Link>
                  ),
                },
                { label: 'Phase', value: PHASE_LABEL[e.phase] },
                { label: 'Content source', value: e.source },
                { label: 'Attack category', value: e.category },
                { label: 'Mode', value: `${MODE_LABEL[d.mode]} (${d.enforced ? 'enforced' : 'not enforced'})` },
              ]}
            />
          </div>
        </section>

        <section aria-label="Content hash">
          <SectionLabel>Content hash</SectionLabel>
          <div className="mt-2">
            <CopyField id="event-content-hash" label="Content hash" hideLabel iconOnly value={e.contentHash} display={shortHash(e.contentHash)} />
          </div>
          <p className="mt-2 text-sm text-ink-muted">Prompt and document text is not stored. Only this hash is kept.</p>
        </section>
      </div>
    </Drawer>
  )
}
