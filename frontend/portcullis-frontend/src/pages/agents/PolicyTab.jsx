import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Icon from '../../components/layout/Icon.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Field from '../../components/ui/Field.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import Tabs from '../../components/ui/Tabs.jsx'
import TextInput from '../../components/ui/TextInput.jsx'
import ThresholdSlider from '../../components/ui/ThresholdSlider.jsx'
import Toggle from '../../components/ui/Toggle.jsx'
import { getAgentPolicy, saveAgentPolicy } from '../../lib/api.js'

const STEP = 0.01
const MODE_OPTIONS = [
  { value: 'monitor', label: 'Monitor' },
  { value: 'enforce', label: 'Enforce' },
]
const CHECKS = [
  { key: 'secretLeakage', title: 'Secret leakage', text: 'Checks the model reply for API keys, tokens and other secrets.', action: 'block', actionLabel: 'Block' },
  { key: 'systemPromptLeakage', title: 'System-prompt leakage', text: "Checks the model reply for text from the agent's system prompt.", action: 'flag', actionLabel: 'Flag' },
]
const FIELDS = ['mode', 'flag', 'block', 'secretLeakage', 'systemPromptLeakage']

const round2 = (v) => Math.round(v * 100) / 100
const fmt = (v) => v.toFixed(2)

export default function PolicyTab() {
  const { agent } = useOutletContext()
  const [saved, setSaved] = useState(null)
  const [draft, setDraft] = useState(null)
  // What is typed in the two number inputs, and their error messages.
  const [text, setText] = useState({ flag: '', block: '' })
  const [errors, setErrors] = useState({ flag: '', block: '' })

  useEffect(() => {
    let ignore = false
    getAgentPolicy(agent.id, agent.mode).then((p) => {
      if (ignore) return
      setSaved(p)
      setDraft(p)
      setText({ flag: fmt(p.flag), block: fmt(p.block) })
    })
    return () => {
      ignore = true
    }
  }, [agent.id, agent.mode])

  if (!draft) return null

  const dirty = FIELDS.some((f) => draft[f] !== saved[f])
  const set = (field, value) => setDraft((d) => ({ ...d, [field]: value }))

  // Clamp a threshold to 0..1 and keep Flag below Block. Returns the allowed value.
  function clampThreshold(kind, value) {
    const lo = kind === 'flag' ? 0 : round2(draft.flag + STEP)
    const hi = kind === 'flag' ? round2(draft.block - STEP) : 1
    return Math.min(hi, Math.max(lo, round2(value)))
  }

  // Used by the slider handles: always lands on a valid value and updates the inputs.
  function moveHandle(kind, value) {
    const next = clampThreshold(kind, value)
    set(kind, next)
    setText((t) => ({ ...t, [kind]: fmt(next) }))
    setErrors((e) => ({ ...e, [kind]: '' }))
  }

  // Used by the number inputs: clamps, and says why when the typed value was not allowed.
  function typeValue(kind, raw) {
    setText((t) => ({ ...t, [kind]: raw }))
    const typed = Number(raw)
    if (raw.trim() === '' || Number.isNaN(typed)) {
      setErrors((e) => ({ ...e, [kind]: 'Enter a number from 0 to 1.' }))
      return
    }
    const next = clampThreshold(kind, typed)
    let message = ''
    if (round2(typed) !== next) {
      if (typed < 0 || typed > 1) message = 'Use a value from 0 to 1.'
      else message = kind === 'flag' ? `Flag must stay below Block (${fmt(draft.block)}).` : `Block must stay above Flag (${fmt(draft.flag)}).`
    }
    set(kind, next)
    setErrors((e) => ({ ...e, [kind]: message }))
  }

  // When leaving an input, show the value that is really in use.
  function settleInput(kind) {
    setText((t) => ({ ...t, [kind]: fmt(draft[kind]) }))
  }

  function resetTo(policy) {
    setDraft(policy)
    setText({ flag: fmt(policy.flag), block: fmt(policy.block) })
    setErrors({ flag: '', block: '' })
  }

  async function save() {
    // Everything except agentId, which goes in separately.
    const values = { ...draft }
    delete values.agentId
    const next = await saveAgentPolicy(agent.id, values)
    setSaved(next)
    resetTo(next)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-ink">Mode</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Enforce applies Allow, Flag and Block. Monitor records the decision it would have made without blocking anything.
            </p>
          </div>
          <Tabs label="Mode" value={draft.mode} onChange={(m) => set('mode', m)} options={MODE_OPTIONS} />
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-5 px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Detection thresholds</h2>
            <p className="mt-1 text-sm text-ink-muted">Applied to the combined risk score (0 to 1) of each piece of content.</p>
          </div>

          <ThresholdSlider flag={draft.flag} block={draft.block} onChange={moveHandle} />

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-[2px] bg-allow" />
              <span className="font-semibold uppercase">Allow</span>
              <span className="text-ink-muted">below {fmt(draft.flag)}</span>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-[2px] bg-flag" />
              <span className="font-semibold uppercase">Flag</span>
              <span className="text-ink-muted">from {fmt(draft.flag)} to {fmt(round2(draft.block - STEP))}</span>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-[2px] bg-block" />
              <span className="font-semibold uppercase">Block</span>
              <span className="text-ink-muted">from {fmt(draft.block)}</span>
            </li>
          </ul>

          <div className="flex flex-wrap items-start gap-4">
            <div className="w-full sm:w-72">
              <Field id="flag-threshold" label="Flag threshold" error={errors.flag}>
                <TextInput
                  id="flag-threshold"
                  mono
                  inputMode="decimal"
                  autoComplete="off"
                  value={text.flag}
                  invalid={Boolean(errors.flag)}
                  onChange={(e) => typeValue('flag', e.target.value)}
                  onBlur={() => settleInput('flag')}
                />
              </Field>
            </div>
            <div className="w-full sm:w-72">
              <Field id="block-threshold" label="Block threshold" error={errors.block}>
                <TextInput
                  id="block-threshold"
                  mono
                  inputMode="decimal"
                  autoComplete="off"
                  value={text.block}
                  invalid={Boolean(errors.block)}
                  onChange={(e) => typeValue('block', e.target.value)}
                  onBlur={() => settleInput('block')}
                />
              </Field>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Response checks">
        <ul className="mx-4 divide-y divide-line border-t border-line sm:mx-5">
          {CHECKS.map((c) => (
            <li key={c.key} className="flex flex-wrap items-center gap-4 py-4">
              <Toggle label={c.title} checked={draft[c.key]} onChange={(v) => set(c.key, v)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{c.title}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{c.text}</p>
              </div>
              <div className="flex items-center gap-3 text-sm text-ink-muted">
                Action
                <StatusDot tone={c.action} className="text-ink">{c.actionLabel}</StatusDot>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <p className="flex items-center gap-3 rounded-card border border-line bg-surface-muted px-4 py-4 text-sm text-ink-muted sm:px-5">
        <Icon name="info" className="size-[18px] shrink-0" />
        If a security check fails, the request is blocked by default.
      </p>

      {dirty && (
        <Card className="animate-fade-in">
          <div role="status" className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5">
            <span className="text-sm font-semibold text-ink">Unsaved changes</span>
            <div className="flex gap-3">
              <Button onClick={() => resetTo(saved)}>Discard</Button>
              <Button variant="primary" onClick={save}>Save changes</Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
