import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../../auth/useAuth.js'
import Button from '../../components/common/Button.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import FormField from '../../components/forms/FormField.jsx'
import { StatusMessage } from '../../components/feedback/States.jsx'
import { optionsFor, statusColumn } from './modules.js'

const resetField = { key: 'password_baru', label: 'Password baru', type: 'password', minLength: 8 }
// Mengubah kumpulan pesan validasi per field menjadi daftar pesan untuk editor.
const errorMessages = (error) => Object.values(error.fields ?? {}).flat().filter(Boolean)

// Membangun halaman data master dari module dan spec, termasuk tabel dan editor untuk entitas terkait.
export default function MasterPage({ module, spec }) {
  const { user, adminRequest } = useAuth()
  const { endpoint, key, fields } = spec
  const [rows, setRows] = useState([])
  const [lookups, setLookups] = useState({})
  const [semester, setSemester] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [editor, setEditor] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState('')
  const requestSequence = useRef(0)
  const pending = useRef(false)

  // Memuat daftar data master dan pilihan formulir yang diperlukan dari endpoint Admin.
  const load = useCallback(async () => {
    const sequence = ++requestSequence.current
    setLoading(true)
    setLoadError('')
    try {
      const sources = [...new Set(fields.map((field) => field.source).filter(Boolean))]
      const [list, groups, options] = await Promise.all([
        adminRequest(endpoint + (semester ? '?id_semester=' + encodeURIComponent(semester) : '')),
        Promise.all(sources.map(async (source) => [source, (await adminRequest(source)).data])),
        spec.classSchedule ? adminRequest(endpoint + '/opsi') : null,
      ])
      if (sequence !== requestSequence.current) return
      setRows(list.data)
      setLookups({ ...Object.fromEntries(groups), ...options?.data })
    } catch (failure) {
      if (sequence === requestSequence.current) setLoadError(errorMessages(failure).join(' ') || failure.message)
    } finally {
      if (sequence === requestSequence.current) setLoading(false)
    }
  }, [adminRequest, endpoint, fields, semester, spec.classSchedule])

  // Memicu pengambilan data dan mengabaikan hasil lama ketika permintaan tidak lagi berlaku.
  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => {
      window.clearTimeout(timer)
      requestSequence.current += 1
    }
  }, [load])

  // Membentuk URL data master dari endpoint dan identitas baris.
  const rowPath = (row) => endpoint + '/' + encodeURIComponent(row[key])
  // Membuka editor tambah atau ubah dengan baris yang dipilih sebagai data awal.
  const edit = (mode, row) => {
    setError(null)
    setNotice('')
    setEditor({ mode, row })
  }
  // Mengirim operasi perubahan data ke Laravel dan menyelaraskan editor serta tabel setelah respons.
  async function mutate(path, method, body, nextSemester) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    setNotice('')
    try {
      const response = await adminRequest(path, { method, body })
      setEditor(null)
      setNotice(response.message || 'Perubahan berhasil disimpan.')
      if (nextSemester && String(nextSemester) !== semester) setSemester(String(nextSemester))
      else await load()
    } catch (failure) {
      setError(failure)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  const editorFields = editor?.mode === 'reset'
    ? [{ ...resetField, optional: !spec.userAccounts }]
    : fields.filter((field) => editor?.mode === 'create' || !field.createOnly)
  // Menyusun masukan formulir dari definisi field lalu memilih operasi tambah atau ubah.
  function submit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const body = {}
    for (const field of editorFields) {
      const value = values.get(field.key)
      const normalized = field.type === 'password' ? value : value.trim()
      if (normalized === '' && field.optional) continue
      if (normalized === '') {
        setError({ message: 'Isi ' + field.label + '.', fields: { [field.key]: ['Isian wajib.'] } })
        return
      }
      body[field.key] = field.type === 'number' ? Number(normalized) : normalized
    }
    const { mode, row } = editor
    if (mode === 'create') void mutate(endpoint, 'POST', body, spec.classSchedule ? body.id_semester : null)
    else if (mode === 'reset') void mutate(rowPath(row) + '/reset-password', 'PUT', body)
    else void mutate(rowPath(row), 'PUT', body, spec.classSchedule ? body.id_semester : null)
  }

  // Menyiapkan tindakan dan data baris untuk dijalankan setelah pengguna mengonfirmasi dialog.
  function ask(label, row, method, suffix = '', body) {
    setEditor(null)
    setError(null)
    setConfirm({ label, row, method, suffix, body })
  }

  const columns = fields.filter((field) => field.type !== 'password').map((field) => ({
    key: field.key,
    label: field.label,
    render: (row) => optionsFor(field, lookups)?.find(([value]) => String(value) === String(row[field.key]))?.[1] ?? row[field.key],
  }))
  if (spec.userAccounts) columns.push({ key: 'role', label: 'Role' })
  const status = statusColumn(spec)
  if (status) columns.push(status)
  columns.push({ key: 'actions', label: 'Tindakan', render: (row) => {
    const self = spec.userAccounts && String(row.id_user) === String(user.id)
    const active = row.user?.is_aktif ?? row.is_aktif
    const linked = spec.userAccounts && row.role !== 'admin'
    const label = row.nama_fakultas ?? row.nama_prodi ?? row.nama_mk ?? row.nama ?? row.nama_kelas ?? row.username ?? row.tahun_ajaran
    // Membuat tombol tindakan tabel yang mengikuti status sibuk editor.
    const action = (text, onClick) => (
      <Button variant="secondary" disabled={busy} aria-label={text + ' ' + label} onClick={onClick}>{text}</Button>
    )
    return <div className="form-actions">
      {!spec.userAccounts && action('Ubah', () => edit('update', row))}
      {!self && !linked && action('Hapus', () => ask('Hapus', row, 'DELETE'))}
      {spec.semester && !active && action('Aktifkan', () => ask('Aktifkan', row, 'PUT', '/aktifkan'))}
      {spec.account && !self && action(active ? 'Nonaktifkan' : 'Aktifkan',
        () => ask(active ? 'Nonaktifkan' : 'Aktifkan', row, 'PUT', '/status', { aktif: !active }))}
      {spec.account && !self && action('Reset password', () => edit('reset', row))}
    </div>
  } })

  return <>
    <PageHeader eyebrow={module.group} title={module.title} description={module.description} />
    <section className="content-panel guide-section" aria-busy={busy}>
      {spec.userAccounts && <p>Tambah akun Admin di sini. Profil dan penghapusan akun Mahasiswa atau Dosen tersedia pada menu masing-masing.</p>}
      {notice && <StatusMessage>{notice}</StatusMessage>}
      {error && <p role="alert" className="field-error">{errorMessages(error).join(' ') || error.message}</p>}
      {!loading && !loadError && <Button disabled={busy} onClick={() => edit('create')}>Tambah {spec.userAccounts ? 'Admin' : module.title}</Button>}
      {spec.classSchedule && <FormField label="Filter periode" value={semester} disabled={busy}
        onChange={(event) => { setEditor(null); setSemester(event.target.value) }}>
        <option value="">Semester aktif</option>
        {(lookups.semester ?? []).map((item) => <option key={item.id_semester} value={item.id_semester}>{item.tahun_ajaran} / {item.periode}</option>)}
      </FormField>}
      {editor && <form key={editor.mode + String(editor.row?.[key])} onSubmit={submit}>
        <h2>{editor.mode === 'reset' ? 'Reset password' : editor.mode === 'update' ? 'Ubah data' : 'Tambah data'}</h2>
        {editor.mode === 'reset' && !spec.userAccounts && <p>Kosongkan untuk menggunakan NIM atau NID sebagai password.</p>}
        {editorFields.map(({ key: fieldKey, label, optional, type, min, max, pattern, placeholder, minLength, maxLength, ...field }) => {
          const options = optionsFor(field, lookups)
          return <FormField key={fieldKey} name={fieldKey} label={label} type={type} min={min} max={max}
            required={!optional} pattern={pattern} placeholder={placeholder} minLength={minLength} maxLength={maxLength}
            disabled={busy} autoComplete={type === 'password' ? 'new-password' : undefined}
            error={error?.fields?.[fieldKey]?.[0]}
            defaultValue={editor.mode === 'reset' ? '' : editor.row?.[fieldKey] ?? (fieldKey === 'id_semester' ? semester : '')}>
            {options && <><option value="">Pilih {label}</option>
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</>}
          </FormField>
        })}
        <div className="form-actions">
          <Button type="submit" busy={busy}>Simpan</Button>
          <Button variant="secondary" disabled={busy} onClick={() => { setEditor(null); setError(null) }}>Batal</Button>
        </div>
      </form>}
      <DataTable caption={module.title} rows={rows} rowKey={(row) => row[key]} columns={columns}
        loading={loading} error={loadError} onRetry={load} />
    </section>
    <ConfirmDialog open={Boolean(confirm)} title={confirm ? confirm.label + ' data?' : 'Konfirmasi'}
      description={confirm ? 'Konfirmasi tindakan untuk data ' + confirm.row[key] + '.' : ''}
      confirmLabel={confirm?.label} onClose={() => setConfirm(null)}
      onConfirm={() => {
        // Menjalankan perubahan yang sudah disiapkan ketika pengguna mengonfirmasi.
        if (!confirm) return
        setConfirm(null)
        void mutate(rowPath(confirm.row) + confirm.suffix, confirm.method, confirm.body)
      }} />
  </>
}

