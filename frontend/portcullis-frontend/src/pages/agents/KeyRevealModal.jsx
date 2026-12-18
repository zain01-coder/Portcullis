import { useEffect, useState } from 'react'
import Icon from '../../components/layout/Icon.jsx'
import CopyField from '../../components/ui/CopyField.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getGateway } from '../../lib/api.js'

// Shown once after a key is created. Only the Done button closes it, and only after the box is ticked.
export default function KeyRevealModal({ agent, gatewayKey, onDone }) {
  const [gateway, setGateway] = useState(null)
  const [stored, setStored] = useState(false)

  useEffect(() => {
    getGateway().then(setGateway)
  }, [])

  if (!gateway) return null

  const baseUrl = `https://${gateway.instance}/v1`
  const client = agent.provider === 'anthropic' ? 'Anthropic' : 'OpenAI'
  const snippet = `client = ${client}(\n    base_url="${baseUrl}",\n    api_key="${gatewayKey}",\n)`

  return (
    <Modal
      title="New gateway key"
      description={`For ${agent.name}`}
      icon={
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-md border border-line bg-navy-50 text-navy-700">
          <Icon name="check" className="size-6" />
        </span>
      }
      dismissible={false}
      submitLabel="Done"
      submitDisabled={!stored}
      onClose={onDone}
      onSubmit={() => stored && onDone()}
    >
      <p role="alert" className="flex items-center gap-3 rounded-md bg-navy-900 px-4 py-3.5 text-sm font-semibold text-white">
        <Icon name="warning" className="size-6 shrink-0" />
        Copy this key now. Only a hash is stored, so it cannot be shown again.
      </p>

      <CopyField id="reveal-key" label="Gateway key" value={gatewayKey} />
      <CopyField id="reveal-base-url" label="Gateway base URL" value={baseUrl} />

      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">Change these two values in your application</p>
        <pre className="overflow-x-auto rounded-card border border-line bg-surface-muted p-4 font-mono text-sm leading-6 text-ink">{snippet}</pre>
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={stored}
          onChange={(e) => setStored(e.target.checked)}
          className="size-[18px] cursor-pointer accent-navy-700"
        />
        I have stored this key
      </label>
    </Modal>
  )
}
