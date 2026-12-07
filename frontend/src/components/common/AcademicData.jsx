import DataTable from './DataTable.jsx'
import FormField from '../forms/FormField.jsx'
import { ErrorState, StatusMessage } from '../feedback/States.jsx'

import { errorText } from '../../utils/academic.js'

// Menampilkan pesan kesalahan pengambilan data dan menyediakan aksi coba lagi.
export function ResourceFeedback({ resource }) {
  if (resource.error) return <ErrorState message={errorText(resource.error)} onRetry={resource.reload} />
  return null
}

// Menampilkan hasil atau kesalahan aksi yang dijalankan pengguna.
export function ActionFeedback({ action }) {
  return <>
    {action.error && <p className="field-error" role="alert">{errorText(action.error)}</p>}
    {action.notice && <StatusMessage>{action.notice}</StatusMessage>}
  </>
}

// Meneruskan hasil request ke tabel bersama dengan menentukan identitas setiap baris.
export function ApiTable({ caption, resource, columns, rowKey, rows }) {
  return <DataTable caption={caption} loading={resource.loading} error={errorText(resource.error)}
    onRetry={resource.reload} rows={rows ?? resource.data?.data ?? []} columns={columns}
    rowKey={typeof rowKey === 'function' ? rowKey : (row) => row[rowKey]} />
}

// Membuat pilihan formulir dari items dengan nilai dan label yang ditentukan pemanggil.
export function Choice({ label, items = [], id, display, prompt = 'Pilih data', ...props }) {
  return <FormField label={label} {...props}>
    <option value="">{prompt}</option>
    {items.map((item) => <option key={item[id]} value={item[id]}>{display(item)}</option>)}
  </FormField>
}

