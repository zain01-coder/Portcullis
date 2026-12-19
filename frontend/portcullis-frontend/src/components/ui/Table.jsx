import { tableFeatures, useTable } from '@tanstack/react-table'

// Core table only (no sorting/filtering yet). Kept at module scope so it stays stable.
const features = tableFeatures({})

// Built on TanStack Table v9. `columns` are TanStack column defs; use
// `meta: { align: 'right' | 'left', className: '...' }` on a column for alignment and cell styles.
// Optional `onRowClick(rowData)` makes whole rows clickable. Links inside a row still handle their own clicks.
export default function Table({ columns, data, getRowId, caption, onRowClick }) {
  const table = useTable({ features, columns, data, getRowId })

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-y border-line bg-surface-muted">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th
                  key={header.id}
                  scope="col"
                  className={`px-3 py-2.5 text-[11px] font-medium tracking-[0.05em] whitespace-nowrap text-ink-muted uppercase first:pl-5 last:pr-5 ${
                    header.column.columnDef.meta?.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-line">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              data-row-id={row.id}
              onClick={onRowClick ? (e) => !e.target.closest('a, button') && onRowClick(row.original) : undefined}
              // Clickable rows can be reached with Tab and opened with Enter or Space.
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault()
                        onRowClick(row.original)
                      }
                    }
                  : undefined
              }
              className={`group/row transition-colors duration-120 ease-portcullis hover:bg-navy-50/60 ${onRowClick ? 'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy-600' : ''}`}
            >
              {row.getAllCells().map((cell) => {
                const meta = cell.column.columnDef.meta
                return (
                  <td
                    key={cell.id}
                    className={`px-3 py-2.5 whitespace-nowrap text-ink first:pl-5 last:pr-5 ${
                      meta?.align === 'right' ? 'text-right' : 'text-left'
                    } ${meta?.className ?? ''}`}
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
