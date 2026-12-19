import { useRef, useState } from 'react'
import Icon from '../../components/layout/Icon.jsx'
import Button from '../../components/ui/Button.jsx'
import Drawer from '../../components/ui/Drawer.jsx'
import Field from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import Tabs from '../../components/ui/Tabs.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import TextInput from '../../components/ui/TextInput.jsx'
import { OPERATORS } from '../../lib/toolRules.js'

const ACTION_OPTIONS = [
  { value: 'allow', label: 'Allow', indicatorClass: 'bg-allow' },
  { value: 'flag', label: 'Flag', indicatorClass: 'bg-flag' },
  { value: 'block', label: 'Block', indicatorClass: 'bg-block' },
]
const OPERATOR_OPTIONS = OPERATORS.map((o) => ({ value: o.value, label: o.label }))

// Add a new rule (rule = null) or edit an existing one.
// `otherTools` are the tool names of this agent's other rules, used for the "must be unique" check.
// The parent keeps this mounted and flips `open`, so the drawer can slide out. Give it a new `key` for each opening.
export default function ToolRuleDrawer({ open, rule, agentName, otherTools, restoreFocusTo, onSave, onDelete, onClose }) {
  // Existing conditions get keys 0..n-1 below; rows added later continue from n.
  const nextKey = useRef(rule?.conditions?.length ?? 0)
  const newRow = (c = { arg: '', op: 'eq', value: '' }) => ({ ...c, key: nextKey.current++ })

  const [tool, setTool] = useState(rule?.tool ?? '')
  const [action, setAction] = useState(rule?.action ?? 'flag')
  const [rows, setRows] = useState(() => (rule?.conditions ?? []).map((c, i) => ({ ...c, key: i })))
  const [note, setNote] = useState(rule?.note ?? '')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const isEdit = Boolean(rule)
  const updateRow = (key, field, value) => setRows((list) => list.map((r) => (r.key === key ? { ...r, [field]: value } : r)))

  function validate() {
    const found = {}
    const name = tool.trim()
    if (name === '') found.tool = 'Enter a tool name.'
    else if (otherTools.includes(name)) found.tool = 'A rule for this tool already exists for this agent.'
    // A row needs both an argument and a value. Fully empty rows are ignored.
    if (rows.some((r) => (r.arg.trim() === '') !== (r.value.trim() === ''))) {
      found.conditions = 'Fill in the argument and the value, or remove the row.'
    }
    return found
  }

  async function handleSave() {
    if (busy) return
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setBusy(true)
    await onSave({
      id: rule?.id,
      tool: tool.trim(),
      action,
      conditions: rows.filter((r) => r.arg.trim() !== '').map((r) => ({ arg: r.arg.trim(), op: r.op, value: r.value.trim() })),
      note: note.trim(),
    })
  }

  async function handleDelete() {
    setBusy(true)
    setConfirmingDelete(false)
    await onDelete()
  }

  return (
    <>
      <Drawer
        open={open}
        title={isEdit ? 'Edit tool rule' : 'Add tool rule'}
        subtitle={agentName}
        onClose={onClose}
        closeOnEscape={!confirmingDelete}
        restoreFocusTo={restoreFocusTo}
        onSubmit={handleSave}
        footer={
          <>
            {isEdit && (
              <Button variant="ghost" onClick={() => setConfirmingDelete(true)} className="-ml-3 !text-block hover:!bg-block/10">
                Delete rule
              </Button>
            )}
            <div className="ml-auto flex gap-3">
              <Button onClick={onClose}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={busy}>
                Save rule
              </Button>
            </div>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <Field id="tool-name" label="Tool name" error={errors.tool}>
            <TextInput
              id="tool-name"
              mono
              value={tool}
              onChange={(e) => setTool(e.target.value)}
              invalid={Boolean(errors.tool)}
              placeholder="send_email"
              autoComplete="off"
            />
          </Field>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink">When the conditions match</span>
            <Tabs label="Action when the conditions match" value={action} onChange={setAction} options={ACTION_OPTIONS} />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink">Argument conditions</span>
            <div className="flex flex-col gap-2">
              {rows.map((row, i) => (
                <div key={row.key} className="grid grid-cols-[minmax(0,1fr)_6.5rem_minmax(0,1fr)_2.5rem] items-center gap-2">
                  <TextInput
                    id={`cond-arg-${row.key}`}
                    mono
                    aria-label={`Argument name for condition ${i + 1}`}
                    value={row.arg}
                    onChange={(e) => updateRow(row.key, 'arg', e.target.value)}
                    placeholder="argument"
                    autoComplete="off"
                  />
                  <Select
                    label={`Operator for condition ${i + 1}`}
                    value={row.op}
                    onChange={(v) => updateRow(row.key, 'op', v)}
                    options={OPERATOR_OPTIONS}
                    className="w-full"
                  />
                  <TextInput
                    id={`cond-value-${row.key}`}
                    mono
                    aria-label={`Value for condition ${i + 1}`}
                    value={row.value}
                    onChange={(e) => updateRow(row.key, 'value', e.target.value)}
                    placeholder="value"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    aria-label={`Remove condition ${i + 1}`}
                    onClick={() => setRows((list) => list.filter((r) => r.key !== row.key))}
                    className="grid size-10 cursor-pointer place-items-center rounded-md text-ink-muted transition duration-120 ease-portcullis hover:bg-surface-muted hover:text-ink active:scale-[0.98] active:duration-80"
                  >
                    <Icon name="close" />
                  </button>
                </div>
              ))}
            </div>
            {errors.conditions && <p className="mt-1.5 text-sm font-medium text-ink">{errors.conditions}</p>}
            <Button variant="ghost" onClick={() => setRows((list) => [...list, newRow()])} className="mt-2 -ml-3">
              <Icon name="plus" />
              Add condition
            </Button>
            <p className="mt-2 text-sm text-ink-muted">The action applies when all conditions match. Leave empty to match any arguments.</p>
          </div>

          <Field id="rule-note" label="Note (optional)">
            <Textarea id="rule-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Drawer>

      {confirmingDelete && (
        <Modal
          title={`Delete rule ${rule.tool}?`}
          onClose={() => setConfirmingDelete(false)}
          onSubmit={handleDelete}
          submitLabel="Delete rule"
          submitVariant="danger"
        >
          <p className="text-sm text-ink-muted">This tool will use the default action for tools with no rule.</p>
        </Modal>
      )}
    </>
  )
}
