import { useState } from 'react'
import { useAuth } from '../../auth/useAuth.js'
import { useAcademicAction, useResource } from '../../hooks/useAcademic.js'
import { ActionFeedback, ApiTable, Choice, ResourceFeedback } from '../../components/common/AcademicData.jsx'
import Button from '../../components/common/Button.jsx'
import FormField from '../../components/forms/FormField.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { query, semesterLabel } from '../../utils/academic.js'

const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })
const moneyFields = [
  ['uang_kuliah', 'Uang kuliah'],
  ['spp_bpp', 'SPP / BPP'],
  ['layanan_kemahasiswaan', 'Layanan kemahasiswaan'],
]
const columns = [
  { key: 'nim', label: 'NIM' },
  { key: 'nama', label: 'Mahasiswa' },
  { key: 'total_utang', label: 'Total', render: (row) => currency.format(row.total_utang) },
  { key: 'terbayar', label: 'Terbayar', render: (row) => currency.format(row.terbayar) },
  { key: 'harus_dibayar', label: 'Sisa', render: (row) => currency.format(row.harus_dibayar) },
  { key: 'jatuh_tempo', label: 'Jatuh tempo' },
  { key: 'status_bayar', label: 'Status' },
]

// Menampilkan dan membentuk tagihan untuk periode yang dipilih Admin.
export default function AdminBills() {
  const { adminRequest } = useAuth()
  const [semester, setSemester] = useState('')
  const terms = useResource(adminRequest, 'semester')
  const active = terms.data?.data.find((term) => term.is_aktif)
  const id = semester || String(active?.id_semester ?? '')
  const bills = useResource(adminRequest, id ? query('tagihan', { id_semester: id }) : null)
  const action = useAcademicAction()

  // Mengirim nominal dan tanggal yang diisi Admin, lalu membaca ulang tagihan periode tersebut.
  function generate(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    void action.run(() => adminRequest('tagihan/generate', {
      method: 'POST', body: { ...body, id_semester: Number(id) },
    }), bills.reload)
  }

  return <>
    <PageHeader eyebrow="Proses akademik" title="Tagihan Mahasiswa" />
    <section className="content-panel guide-section">
      <ResourceFeedback resource={terms} />
      <ActionFeedback action={action} />
      <Choice label="Periode kuliah" items={terms.data?.data} id="id_semester"
        display={semesterLabel} value={id} disabled={action.busy}
        onChange={(event) => setSemester(event.target.value)} />
      {id && <>
        <form key={id} onSubmit={generate}>
          <p>Tagihan dibuat untuk mahasiswa aktif yang belum memiliki tagihan pada periode ini.</p>
          {moneyFields.map(([name, label]) =>
            <FormField key={name} name={name} label={label} type="number" min={0} step="0.01" required />,
          )}
          <FormField name="jatuh_tempo" label="Jatuh tempo" type="date" required />
          <FormField name="jatuh_tempo_pelunasan" label="Jatuh tempo pelunasan" type="date" required />
          <Button type="submit" busy={action.busy}>Buat tagihan</Button>
        </form>
        <ApiTable caption="Daftar Tagihan Mahasiswa" resource={bills} rowKey="id_tagihan" columns={columns} />
      </>}
    </section>
  </>
}
