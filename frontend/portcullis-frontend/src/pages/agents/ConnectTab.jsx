import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Icon from '../../components/layout/Icon.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import { PROVIDERS } from '../../lib/api.js'

// The code sample changes with the provider. OpenAI-compatible uses the OpenAI client too.
function quickStart(provider, baseUrl, key) {
  if (provider === 'anthropic') {
    return `import anthropic

client = anthropic.Anthropic(
    base_url="${baseUrl}",
    api_key="${key}",
)`
  }
  return `from openai import OpenAI

client = OpenAI(
    base_url="${baseUrl}",
    api_key="${key}",
)`
}

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard?.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Button onClick={copy} aria-label={copied ? 'Copied' : label} title={copied ? 'Copied' : label} className="size-10 !p-0">
      <Icon name={copied ? 'check' : 'copy'} />
    </Button>
  )
}

function ReadOnlyField({ id, label, value, copyLabel }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          readOnly
          value={value}
          className="h-10 min-w-0 flex-1 rounded-md border border-line bg-surface-muted px-3 font-mono text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-600"
        />
        {copyLabel && <CopyButton value={value} label={copyLabel} />}
      </div>
    </div>
  )
}

export default function ConnectTab() {
  const { agent, gateway } = useOutletContext()
  const baseUrl = `https://${gateway.instance}/v1`
  const disabled = agent.mode === 'disabled'
  const providerLabel = PROVIDERS.find((p) => p.value === agent.provider)?.label ?? agent.provider
  // Traffic in the last 24 h means the agent is connected. Disabled agents are blocked at the gateway.
  const receiving = !disabled && agent.lastActivitySeconds < 3600

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card title="Connection">
          <div className="flex flex-1 flex-col gap-4 px-4 pb-5 sm:px-5">
            <ReadOnlyField id="gateway-url" label="Gateway base URL" value={baseUrl} copyLabel="Copy base URL" />
            <div>
              <ReadOnlyField id="gateway-key" label="Gateway key" value={agent.keyId} />
              <p className="mt-2 text-sm text-ink-muted">Only the prefix is kept. Create a new key under Keys and Provider if this one is lost.</p>
            </div>
            <dl className="divide-y divide-line border-t border-line text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-ink-muted">Status</dt>
                <dd>
                  {disabled ? (
                    <StatusDot tone="disabled" className="text-ink-muted">Disabled</StatusDot>
                  ) : receiving ? (
                    <StatusDot tone="allow" className="text-allow">Receiving traffic</StatusDot>
                  ) : (
                    <StatusDot tone="monitor" className="text-ink-muted">Waiting for traffic</StatusDot>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-3">
                <dt className="text-ink-muted">Provider</dt>
                <dd className="font-medium text-ink">{providerLabel}</dd>
              </div>
            </dl>
          </div>
        </Card>

        <Card title="Quick start">
          <div className="flex-1 px-4 pb-5 sm:px-5">
            <p className="mb-3 text-sm text-ink-muted">Change only the base URL and the API key in your application.</p>
            <pre className="overflow-x-auto rounded-card border border-line bg-surface-muted p-4 font-mono text-sm leading-6 text-ink">
              {quickStart(agent.provider, baseUrl, agent.keyId)}
            </pre>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Danger zone</h2>
            <p className="mt-1 text-sm text-ink-muted">Disabling stops this agent from using the gateway. Deleting removes the agent and its keys.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary">{disabled ? 'Enable agent' : 'Disable agent'}</Button>
            <Button variant="danger">Delete agent</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
