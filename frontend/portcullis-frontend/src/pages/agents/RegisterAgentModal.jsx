import { useState } from 'react'
import Field from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import Tabs from '../../components/ui/Tabs.jsx'
import TextInput from '../../components/ui/TextInput.jsx'
import { PROVIDERS, registerAgent } from '../../lib/api.js'

// The two choices for "Starting mode".
const START_MODES = [
  { value: 'monitor', label: 'Monitor' },
  { value: 'enforce', label: 'Enforce' },
]

// Checks the form. Returns an object of error messages, e.g. { name: 'Enter an agent name.' }.
// An empty object means the form is valid.
function validate(form, existingNames) {
  const errors = {}
  const name = form.name.trim()

  if (name === '') {
    errors.name = 'Enter an agent name.'
  } else if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    errors.name = 'Use lowercase letters, numbers and hyphens.'
  } else if (existingNames.includes(name)) {
    errors.name = 'An agent with this name already exists.'
  }

  // The base URL is only needed for OpenAI-compatible providers.
  if (form.provider === 'openai-compatible' && !form.baseUrl.startsWith('http')) {
    errors.baseUrl = 'Enter a full URL, for example https://llm.internal.acme.example/v1.'
  }

  if (form.apiKey.trim() === '') {
    errors.apiKey = 'Enter the provider API key.'
  }

  return errors
}

export default function RegisterAgentModal({ existingNames, onClose, onRegistered }) {
  // One state value per form field.
  const [name, setName] = useState('')
  const [provider, setProvider] = useState('openai-compatible')
  const [baseUrl, setBaseUrl] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [mode, setMode] = useState('monitor')

  // Error messages shown under the fields.
  const [errors, setErrors] = useState({})

  // Runs when the user clicks "Register agent" (or presses Enter).
  async function handleSubmit() {
    const form = { name, provider, baseUrl, apiKey, mode }
    const foundErrors = validate(form, existingNames)
    setErrors(foundErrors)

    // Stop here if there is at least one error.
    if (Object.keys(foundErrors).length > 0) return

    const { agent, gatewayKey } = await registerAgent(form)
    onRegistered(agent, gatewayKey)
  }

  return (
    <Modal
      title="Register agent"
      description="The gateway key is shown once, right after you register."
      submitLabel="Register agent"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <Field id="agent-name" label="Agent name" error={errors.name}>
        <TextInput
          id="agent-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          invalid={Boolean(errors.name)}
          placeholder="contracts-reviewer"
          autoComplete="off"
        />
      </Field>

      <Field id="agent-provider" label="Provider">
        <Select id="agent-provider" value={provider} onChange={setProvider} options={PROVIDERS} className="w-full" />
      </Field>

      {/* Only shown for OpenAI-compatible providers */}
      {provider === 'openai-compatible' && (
        <Field id="agent-base-url" label="Provider base URL" hint="Shown only for OpenAI-compatible providers." error={errors.baseUrl}>
          <TextInput
            id="agent-base-url"
            mono
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
            invalid={Boolean(errors.baseUrl)}
            placeholder="https://llm.internal.acme.example/v1"
            autoComplete="off"
          />
        </Field>
      )}

      <Field id="agent-api-key" label="Provider API key" hint="Stored encrypted. It cannot be viewed again after saving." error={errors.apiKey}>
        <TextInput
          id="agent-api-key"
          type="password"
          mono
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          invalid={Boolean(errors.apiKey)}
          autoComplete="off"
        />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">Starting mode</span>
        <Tabs label="Starting mode" value={mode} onChange={setMode} options={START_MODES} />
        <p className="mt-1.5 text-sm text-ink-muted">
          Monitor records decisions without blocking anything. Switch to Enforce once error rates are known.
        </p>
      </div>
    </Modal>
  )
}
