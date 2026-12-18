import { useCallback, useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Select from '../../components/ui/Select.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import Table from '../../components/ui/Table.jsx'
import { formatNumber } from '../../lib/format.js'
import { deleteToolRule, getToolRules, saveToolRule, setToolDefaultAction } from '../../lib/api.js'
import { describeConditions } from '../../lib/toolRules.js'
import ToolRuleDrawer from './ToolRuleDrawer.jsx'

const ACTION_OPTIONS = [
  { value: 'allow', label: 'Allow' },
  { value: 'flag', label: 'Flag' },
  { value: 'block', label: 'Block' },
]
const ACTION_LABEL = { allow: 'Allow', flag: 'Flag', block: 'Block' }
const ANOMALY_LABEL = { learning: 'Learning', active: 'Active' }

const makeColumns = (onEdit) => [
  { accessorKey: 'tool', header: 'Tool', meta: { className: 'font-mono' } },
  { id: 'conditions', header: 'Conditions', accessorFn: (r) => describeConditions(r.conditions) },
  { accessorKey: 'action', header: 'Action', cell: (c) => <StatusDot tone={c.getValue()}>{ACTION_LABEL[c.getValue()]}</StatusDot> },
  {
    id: 'edit',
    header: () => <span className="sr-only">Edit</span>,
    cell: ({ row }) => (
      <Button variant="ghost" aria-label={`Edit rule for ${row.original.tool}`} onClick={(e) => onEdit(row.original, e.currentTarget)}>
        Edit
      </Button>
    ),
    meta: { align: 'right' },
  },
]

export default function ToolRulesTab() {
  const { agent } = useOutletContext()
  const [data, setData] = useState(null)
  const [defaultAction, setDefaultAction] = useState('flag')
  // The rule drawer: { id, open, rule (null = add), opener }. Kept after closing so it can slide out.
  const [drawer, setDrawer] = useState(null)

  useEffect(() => {
    let ignore = false
    getToolRules(agent.id).then((d) => {
      if (ignore) return
      setData(d)
      setDefaultAction(d.defaultAction)
    })
    return () => {
      ignore = true
    }
  }, [agent.id])

  // Add rule (rule = null) and Edit both open the drawer. `opener` is the button to focus again when it closes.
  const openDrawer = useCallback((rule, opener) => {
    setDrawer((d) => ({ id: (d?.id ?? 0) + 1, open: true, rule, opener }))
  }, [])
  const closeDrawer = useCallback(() => setDrawer((d) => d && { ...d, open: false }), [])
  const columns = useMemo(() => makeColumns(openDrawer), [openDrawer])

  if (!data) return null

  async function handleSave(values) {
    const saved = await saveToolRule(agent.id, values)
    setData((d) => ({
      ...d,
      rules: d.rules.some((r) => r.id === saved.id) ? d.rules.map((r) => (r.id === saved.id ? saved : r)) : [...d.rules, saved],
    }))
    closeDrawer()
  }

  async function handleDelete() {
    const { id } = drawer.rule
    await deleteToolRule(id)
    setData((d) => ({ ...d, rules: d.rules.filter((r) => r.id !== id) }))
    closeDrawer()
  }

  function changeDefault(value) {
    setDefaultAction(value)
    setToolDefaultAction(agent.id, value)
  }

  const { anomaly, rules } = data
  const addRule = (
    <Button variant="primary" onClick={(e) => openDrawer(null, e.currentTarget)}>
      Add rule
    </Button>
  )

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-sm font-semibold text-ink">Tool-call anomaly detection (AI-4)</h2>
              <StatusDot tone={anomaly.status === 'active' ? 'enforce' : 'monitor'}>{ANOMALY_LABEL[anomaly.status]}</StatusDot>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Learns this agent's normal tool calls (arguments, frequency, timing) and flags unusual ones. The rules below apply while it learns.
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-medium text-ink tabular-nums">{formatNumber(anomaly.observed)}</p>
            <p className="text-sm text-ink-muted">tool calls observed</p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 className="text-sm font-semibold text-ink">Tool rules</h2>
            <div className="flex items-center gap-2 text-sm text-ink-muted">
              <span aria-hidden="true">Tools with no rule:</span>
              <Select label="Action for tools with no rule" value={defaultAction} onChange={changeDefault} options={ACTION_OPTIONS} className="w-28" />
            </div>
          </div>
          {rules.length > 0 && addRule}
        </div>

        {rules.length > 0 ? (
          <Table caption={`Tool rules for ${agent.name}`} columns={columns} data={rules} getRowId={(r) => r.id} />
        ) : (
          <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
            <div>
              <p className="text-sm font-semibold text-ink">No tool rules yet</p>
              <p className="mt-1 text-sm text-ink-muted">Tools with no rule are set to {ACTION_LABEL[defaultAction]}.</p>
            </div>
            {addRule}
          </div>
        )}
      </Card>

      {drawer && (
        <ToolRuleDrawer
          key={drawer.id}
          open={drawer.open}
          rule={drawer.rule}
          agentName={agent.name}
          otherTools={rules.filter((r) => r.id !== drawer.rule?.id).map((r) => r.tool)}
          restoreFocusTo={drawer.opener}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={closeDrawer}
        />
      )}
    </div>
  )
}
