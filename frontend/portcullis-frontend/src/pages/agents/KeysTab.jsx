import { useCallback, useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Modal from '../../components/ui/Modal.jsx'
import StatusDot from '../../components/ui/StatusDot.jsx'
import Table from '../../components/ui/Table.jsx'
import { PROVIDERS, createKey, getAgentKeys, revokeKey } from '../../lib/api.js'
import { formatDate, formatRelative } from '../../lib/format.js'
import KeyRevealModal from './KeyRevealModal.jsx'

export default function KeysTab() {
  const { agent } = useOutletContext()
  const [keys, setKeys] = useState(null)
  const [toRevoke, setToRevoke] = useState(null)
  // The full new key, while the key reveal modal is open.
  const [reveal, setReveal] = useState(null)

  useEffect(() => {
    let ignore = false
    getAgentKeys(agent.id).then((k) => {
      if (!ignore) setKeys(k)
    })
    return () => {
      ignore = true
    }
  }, [agent.id])

  // Create key and Rotate both add a new active key, then show it once.
  const issueKey = useCallback(async () => {
    const { gatewayKey, record } = await createKey(agent.id)
    setKeys((list) => [record, ...(list ?? [])])
    setReveal(gatewayKey)
  }, [agent.id])

  const columns = useMemo(
    () => [
      { accessorKey: 'prefix', header: 'Key prefix', meta: { className: 'font-mono' } },
      { accessorKey: 'createdAt', header: 'Created', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'lastUsedSeconds', header: 'Last used', cell: (c) => formatRelative(c.getValue()) },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (c) =>
          c.getValue() === 'active' ? (
            <StatusDot tone="allow">Active</StatusDot>
          ) : (
            <StatusDot tone="disabled" className="text-ink-muted">Revoked</StatusDot>
          ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) =>
          row.original.status === 'active' && (
            <div className="flex justify-end gap-2">
              <Button aria-label={`Rotate key ${row.original.prefix}`} onClick={issueKey}>
                Rotate
              </Button>
              <Button
                aria-label={`Revoke key ${row.original.prefix}`}
                onClick={() => setToRevoke(row.original)}
                className="!border-block/40 !text-block"
              >
                Revoke
              </Button>
            </div>
          ),
        meta: { align: 'right' },
      },
    ],
    [issueKey],
  )

  async function confirmRevoke() {
    const { id } = toRevoke
    await revokeKey(id)
    setKeys((list) => list.map((k) => (k.id === id ? { ...k, status: 'revoked' } : k)))
    setToRevoke(null)
  }

  const providerLabel = PROVIDERS.find((p) => p.value === agent.provider)?.label ?? agent.provider

  return (
    <div className="flex flex-col gap-4">
      <Card title="Gateway keys" divided action={<Button variant="primary" onClick={issueKey}>Create key</Button>}>
        {keys && keys.length > 0 ? (
          <Table caption={`Gateway keys for ${agent.name}`} columns={columns} data={keys} getRowId={(k) => k.id} />
        ) : (
          keys && <p className="px-5 py-8 text-sm text-ink-muted">No gateway keys yet. Create a key to connect this agent.</p>
        )}
      </Card>

      <Card title="Provider">
        <div className="flex flex-col gap-5 px-4 pb-5 sm:px-5">
          <dl className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
            <div>
              <dt className="text-ink-muted">Provider</dt>
              <dd className="mt-0.5 font-medium text-ink">{providerLabel}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Base URL</dt>
              <dd className="mt-0.5 font-medium text-ink">Default provider endpoint</dd>
            </div>
          </dl>
          <div>
            <label htmlFor="provider-key" className="mb-1.5 block text-sm font-medium text-ink">
              Provider API key
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                id="provider-key"
                readOnly
                value="••••••••••••••••"
                className="h-10 w-full max-w-[360px] min-w-0 flex-1 rounded-md border border-line bg-surface-muted px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-600"
              />
              <Button className="h-10">Replace credential</Button>
            </div>
            <p className="mt-2 text-sm text-ink-muted">Stored encrypted. It is never shown again.</p>
          </div>
        </div>
      </Card>

      {reveal && <KeyRevealModal agent={agent} gatewayKey={reveal} onDone={() => setReveal(null)} />}

      {toRevoke && (
        <Modal
          title={`Revoke key ${toRevoke.prefix}?`}
          onClose={() => setToRevoke(null)}
          onSubmit={confirmRevoke}
          submitLabel="Revoke key"
          submitVariant="danger"
        >
          <p className="text-sm text-ink-muted">Applications using this key will immediately receive authentication errors.</p>
        </Modal>
      )}
    </div>
  )
}
