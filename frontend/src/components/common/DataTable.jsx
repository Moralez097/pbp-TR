import { EmptyState, ErrorState } from '../feedback/States.jsx'

// Membangun tabel dari rows dan definisi columns, termasuk keadaan kosong dan pemuatan.
export default function DataTable({
  caption,
  columns,
  rows,
  rowKey,
  loading = false,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
}) {
  if (loading) return <div aria-busy="true" />
  if (error) return <ErrorState message={error} onRetry={onRetry} />
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />
  return (
    <div
      className="table-scroll"
      tabIndex={0}
      role="region"
      aria-label={`${caption}, tabel dapat digeser`}
    >
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.className}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
