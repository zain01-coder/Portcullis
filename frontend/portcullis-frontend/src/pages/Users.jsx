import { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '../components/layout/PageHeader.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import InfoNote from '../components/ui/InfoNote.jsx'
import StatusDot from '../components/ui/StatusDot.jsx'
import Table from '../components/ui/Table.jsx'
import { getCurrentUser, getUsers } from '../lib/api.js'
import { formatSignIn } from '../lib/format.js'
import AddUserModal from './users/AddUserModal.jsx'

// Enabled Deactivate: red outline. Disabled: flat grey, no hover or press feedback.
const DEACTIVATE_ENABLED = '!border-block/40 !text-block hover:!border-block hover:!bg-block/5'
const DEACTIVATE_DISABLED = 'disabled:border-line disabled:bg-surface-muted disabled:text-ink-faint disabled:opacity-100 disabled:active:scale-100'

// Why a user cannot be deactivated, or null if they can.
function deactivateBlockedReason(user, currentUserId, activeCount) {
  if (user.id === currentUserId) return 'You cannot deactivate your own account.'
  if (user.status === 'revoked') return 'This user is already revoked.'
  if (activeCount <= 1) return 'The last active administrator cannot be deactivated.'
  return null
}

export default function Users() {
  // null means "still loading".
  const [users, setUsers] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  // The user in the Deactivate confirm dialog, while it is open.
  const [toDeactivate, setToDeactivate] = useState(null)
  // Where focus goes when the dialog closes. Empty means "back to the button that opened it".
  const focusAfterClose = useRef(null)
  const [addOpen, setAddOpen] = useState(false)
  const addButtonRef = useRef(null)

  useEffect(() => {
    let ignore = false
    Promise.all([getUsers(), getCurrentUser()]).then(([list, me]) => {
      if (ignore) return
      setUsers(list)
      setCurrentUserId(me.id)
    })
    return () => {
      ignore = true
    }
  }, [])

  const activeCount = users?.filter((u) => u.status === 'active').length ?? 0

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.name}
            {row.original.id === currentUserId && ' (you)'}
          </span>
        ),
      },
      { accessorKey: 'email', header: 'Email', meta: { className: '!text-ink-muted' } },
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
        accessorKey: 'lastSignInAt',
        header: 'Last sign-in',
        cell: (c) => (c.getValue() ? <time dateTime={c.getValue()}>{formatSignIn(c.getValue())}</time> : 'Never'),
        meta: { className: '!text-ink-muted tabular-nums' },
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const user = row.original
          const blockedReason = deactivateBlockedReason(user, currentUserId, activeCount)
          return (
            <div className="flex justify-end gap-2">
              {/* Placeholder: password reset is not wired up yet. */}
              <Button id={`reset-${user.id}`} aria-label={`Reset password for ${user.name}`}>
                Reset password
              </Button>
              <Button
                aria-label={`Deactivate ${user.name}`}
                title={blockedReason ?? undefined}
                disabled={Boolean(blockedReason)}
                onClick={() => {
                  focusAfterClose.current = null
                  setToDeactivate(user)
                }}
                className={blockedReason ? DEACTIVATE_DISABLED : DEACTIVATE_ENABLED}
              >
                Deactivate
              </Button>
            </div>
          )
        },
        meta: { align: 'right' },
      },
    ],
    [currentUserId, activeCount],
  )

  function confirmDeactivate() {
    const { id } = toDeactivate
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, status: 'revoked' } : u)))
    // That row's Deactivate button is now disabled, so send focus to its Reset password button.
    focusAfterClose.current = document.getElementById(`reset-${id}`)
  }

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-4">
      <PageHeader
        title="Users"
        subtitle="People who can sign in to this dashboard. Every user is an administrator."
        action={
          <Button ref={addButtonRef} variant="primary" onClick={() => setAddOpen(true)} disabled={!users}>
            Add user
          </Button>
        }
      />

      {users && (
        <>
          <Card>
            <Table caption="Users" columns={columns} data={users} getRowId={(u) => u.id} />
          </Card>

          <InfoNote>The last active administrator cannot be deactivated, and you cannot deactivate your own account.</InfoNote>
        </>
      )}

      {addOpen && (
        <AddUserModal
          existingEmails={users.map((u) => u.email.toLowerCase())}
          onAdded={(user) => setUsers((list) => [...list, user])}
          onClose={() => setAddOpen(false)}
          restoreFocusTo={addButtonRef}
        />
      )}

      {toDeactivate && (
        <ConfirmDialog
          title={`Deactivate ${toDeactivate.name}?`}
          message="They will be signed out and will not be able to sign in again."
          confirmLabel="Deactivate"
          onConfirm={confirmDeactivate}
          onClose={() => setToDeactivate(null)}
          restoreFocusTo={focusAfterClose}
        />
      )}
    </div>
  )
}
