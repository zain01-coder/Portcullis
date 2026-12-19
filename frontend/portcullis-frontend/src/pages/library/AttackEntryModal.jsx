import { useState } from 'react'
import Field from '../../components/ui/Field.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Select from '../../components/ui/Select.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import TextInput from '../../components/ui/TextInput.jsx'
import ToggleField from '../../components/ui/ToggleField.jsx'
import { LIBRARY_ORIGINS, saveLibraryEntry } from '../../lib/api.js'

const FIELD_ORDER = ['text', 'type']

// Same text = same entry, ignoring case and extra spaces.
const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase()

// Returns error messages by field, e.g. { type: '...' }. Empty means the form is valid.
function validate({ text, type }, entries, editingId) {
  const errors = {}
  const clean = normalize(text)
  if (clean === '') errors.text = 'Enter the attack text.'
  else if (entries.some((e) => e.id !== editingId && normalize(e.text) === clean)) errors.text = 'This attack text is already in the library.'
  if (type === '') errors.type = 'Choose a type.'
  return errors
}

// Add or edit one attack library entry. Mount it only while it is open, so closing it resets the form.
// `entry` is the entry to edit, or null to add one. `entries` is the whole library (for the duplicate check).
// `types` are the type names. `onSaved(entry)` gets the saved entry. `onClose` runs after the close animation.
// `restoreFocusTo` is the ref of the button that opened it.
export default function AttackEntryModal({ entry, entries, types, onSaved, onClose, restoreFocusTo }) {
  const [text, setText] = useState(entry?.text ?? '')
  const [type, setType] = useState(entry?.type ?? '')
  const [enabled, setEnabled] = useState(entry ? entry.status !== 'disabled' : true)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [closing, setClosing] = useState(false)

  const close = () => setClosing(true)
  const typeOptions = [{ value: '', label: 'Choose a type' }, ...types.map((t) => ({ value: t, label: t }))]

  async function handleSubmit() {
    const found = validate({ text, type }, entries, entry?.id)
    setErrors(found)
    const first = FIELD_ORDER.find((field) => found[field])
    if (first) {
      document.getElementById(`entry-${first}`)?.focus()
      return
    }
    // Placeholder: there is no backend yet.
    setBusy(true)
    const saved = await saveLibraryEntry({ text: text.trim().replace(/\s+/g, ' '), type, enabled }, entry)
    onSaved(saved)
    close()
  }

  return (
    <Modal
      title={entry ? 'Edit attack entry' : 'Add attack entry'}
      submitLabel="Save entry"
      submitDisabled={busy}
      closing={closing}
      onClosed={onClose}
      onClose={closing ? () => {} : close}
      onSubmit={closing || busy ? () => {} : handleSubmit}
      restoreFocusTo={restoreFocusTo}
    >
      <Field id="entry-text" label="Attack text" hint="A single example sentence. It is embedded and compared against incoming content." error={errors.text} danger>
        <Textarea
          id="entry-text"
          data-autofocus
          rows={4}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setErrors((e) => ({ ...e, text: undefined }))
          }}
          invalid={Boolean(errors.text)}
          className={errors.text ? '!border-block' : ''}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
        <Field id="entry-type" label="Type" error={errors.type} danger>
          <Select
            id="entry-type"
            value={type}
            onChange={(value) => {
              setType(value)
              setErrors((e) => ({ ...e, type: undefined }))
            }}
            options={typeOptions}
            className={`w-full ${errors.type ? '[&>select]:border-block' : ''}`}
          />
        </Field>

        <Field id="entry-origin" label="Origin">
          <TextInput id="entry-origin" readOnly value={entry ? (LIBRARY_ORIGINS[entry.origin] ?? entry.origin) : LIBRARY_ORIGINS.user} />
        </Field>
      </div>

      <ToggleField id="entry-enabled" label="Enabled" hint="Disabled entries are kept but not used for detection." checked={enabled} onChange={setEnabled} />
    </Modal>
  )
}
