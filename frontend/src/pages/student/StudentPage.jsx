import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { publicFileUrl } from '../../utils/publicFile.js'
import { useAuth } from '../../auth/useAuth.js'
import { useAcademicAction, useResource } from '../../hooks/useAcademic.js'
import Button from '../../components/common/Button.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import FormField from '../../components/forms/FormField.jsx'
import { EmptyState } from '../../components/feedback/States.jsx'
import { ActionFeedback, ApiTable, Choice, ResourceFeedback } from '../../components/common/AcademicData.jsx'
import { dateTimeLabel, query, semesterLabel } from '../../utils/academic.js'

// Mengubah pasangan key dan label menjadi definisi kolom tabel.
const columns = (fields) => fields.map(([key, label]) => ({ key, label }))
const courseColumns = columns([['kode', 'Kode'], ['matakuliah', 'Mata kuliah'], ['sks', 'SKS']])
const grades = [...courseColumns, ...columns([['nilai', 'Nilai'], ['ak', 'Angka kualitas']])]
// Menyusun identitas baris nilai dari kode dan informasi pengambilan.
const gradeKey = (item) => item.kode + '-' + (item.tahun_ambil ?? item.status_ambil ?? '')
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })

// Memilih halaman akademik mahasiswa berdasarkan kind dengan memakai permintaan sesi.
export default function StudentPage({ module, kind }) {
  const { apiRequest, user } = useAuth()
  const Content = { courses: Courses, classes: Classes, kst: StudyCard, results: Results,
    schedule: Schedule, transcript: Transcript, bills: Bills, pkm: Activity, proposal: Proposal,
    tasks: Tasks }[kind]
  return <>
    <PageHeader eyebrow={module.group} title={module.title} description={module.description} />
    <section className="content-panel guide-section">
      <Content request={apiRequest} user={user} />
    </section>
  </>
}

// Menampilkan mata kuliah yang bisa dibuka untuk melihat pilihan kelas.
function Courses({ request }) {
  const list = useResource(request, '/registrasi/matakuliah')
  return <ApiTable caption="Mata kuliah semester aktif" resource={list} rowKey="kode_mk" columns={[
    ...columns([['kode_mk', 'Kode'], ['nama_mk', 'Mata kuliah'], ['sks_akademik', 'SKS']]),
    { key: 'actions', label: 'Tindakan', render: (row) =>
      <Link className="button button--secondary" to={'/registrasi/' + encodeURIComponent(row.kode_mk)}>Lihat kelas</Link> },
  ]} />
}

// Memuat pilihan kelas untuk kode mata kuliah dan meminta konfirmasi sebelum registrasi.
function Classes({ request }) {
  const { kodeMK } = useParams()
  const list = useResource(request, '/registrasi/matakuliah/' + encodeURIComponent(kodeMK) + '/kelas')
  const action = useAcademicAction()
  const [selected, setSelected] = useState(null)
  return <>
    <p><Link to="/registrasi">Kembali ke registrasi</Link> · <Link to="/kartu-studi">Lihat Kartu Studi</Link></p>
    <ActionFeedback action={action} />
    <ApiTable caption={'Kelas mata kuliah ' + kodeMK} resource={list} rowKey="id_kelas" columns={[
      ...columns([['kode_kelas', 'Kode'], ['nama_kelas', 'Kelas'], ['nama_pengampu', 'Dosen'], ['hari', 'Hari'],
        ['jam', 'Jam'], ['ruang', 'Ruang'], ['kapasitas', 'Kapasitas'], ['sisa_kursi', 'Kursi tersisa']]),
      { key: 'actions', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" disabled={row.sisa_kursi <= 0 || action.busy}
          onClick={() => setSelected(row)}>Ambil kelas</Button> },
    ]} />
    <ConfirmDialog open={Boolean(selected)} title="Ambil kelas ini?" description={selected?.nama_kelas ?? ''}
      confirmLabel="Ambil kelas" onClose={() => setSelected(null)} onConfirm={() => {
        // Mengirim registrasi kelas setelah mahasiswa menyetujui pilihan.
        const id_kelas = selected.id_kelas
        setSelected(null)
        void action.run(() => request('/registrasi/kelas', { method: 'POST', body: { id_kelas } }), list.reload)
      }} />
  </>
}

// Menghasilkan aksi unduh yang meminta PDF dari API dan menyimpan hasilnya dengan nama filename.
function downloadPdf(request, path, filename) {
  // Meminta PDF sebagai blob, memicu unduhan browser, lalu melepas URL sementara.
  return async () => {
    const file = await request(path, { responseType: 'pdf' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
    return { message: 'PDF siap diunduh.' }
  }
}

// Menampilkan isi KST mahasiswa serta menyediakan aksi penghapusan kelas dan unduh.
function StudyCard({ request, user }) {
  const kst = useResource(request, '/kartu-studi')
  const action = useAcademicAction()
  const [remove, setRemove] = useState(null)
  return <>
    <ActionFeedback action={action} />
    {kst.data && <p>{user.period ? user.period.year + ' / ' + user.period.term : 'Semester aktif belum tersedia'}
      {' · SKS akademik '}{kst.data.total_sksa}{' · SKS beban '}{kst.data.total_sksb}</p>}
    {kst.data?.data.length > 0 && <Button busy={action.busy} onClick={() =>
      action.run(downloadPdf(request, '/kartu-studi/download', 'kartu-studi.pdf'))}>Unduh PDF KST</Button>}
    <ApiTable caption="Kartu Studi semester aktif" resource={kst} rowKey="id_detail" columns={[
      ...columns([['kode', 'Kode'], ['matakuliah', 'Mata kuliah'], ['status_ambil', 'Status'], ['sksa', 'SKS akademik'], ['sksb', 'SKS beban']]),
      { key: 'schedule', label: 'Jadwal', render: ({ keterangan }) => [keterangan.hari, keterangan.jam, keterangan.ruang].join(' · ') },
      { key: 'teacher', label: 'Dosen', render: (row) => row.keterangan.nama_dosen },
      { key: 'action', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" disabled={action.busy} onClick={() => setRemove(row)}>Hapus kelas</Button> },
    ]} />
    <ConfirmDialog open={Boolean(remove)} title="Hapus kelas dari KST?" description={remove?.matakuliah ?? ''}
      confirmLabel="Hapus" onClose={() => setRemove(null)} onConfirm={() => {
        // Menghapus kelas dari KST setelah mahasiswa mengonfirmasi.
        const id = remove.id_detail
        setRemove(null)
        void action.run(() => request('/kartu-studi/detail/' + id, { method: 'DELETE' }), kst.reload)
      }} />
  </>
}

// Menampilkan hasil studi untuk semester yang dipilih mahasiswa.
function Results({ request }) {
  const [term, setTerm] = useState('')
  const semesters = useResource(request, '/semester')
  const results = useResource(request, term ? query('/hasil-studi', { id_semester: term }) : '/hasil-studi')
  return <>
    <ResourceFeedback resource={semesters} />
    <Choice label="Periode hasil studi" items={semesters.data?.data} id="id_semester"
      display={semesterLabel} prompt="Hasil terbaru" value={term} onChange={(event) => setTerm(event.target.value)} />
    {results.data && <p>{semesterLabel(results.data.semester)} · SKS {results.data.total_sks}
      {' · Angka kualitas '}{results.data.total_ak}{' · IPS '}{results.data.ipsem}</p>}
    <ApiTable caption="Hasil Studi" resource={results} rowKey={gradeKey} columns={[
      ...grades, { key: 'status_ambil', label: 'Status' },
    ]} />
  </>
}

// Menampilkan jadwal kelas, presensi, dan akses RPS mahasiswa.
function Schedule({ request }) {
  const [selected, setSelected] = useState(null)
  const list = useResource(request, '/jadwal-kuliah')
  const attendance = useResource(request, selected ? '/jadwal-kuliah/' + selected.id_detail + '/presensi' : null)
  return <>
    <ApiTable caption="Jadwal perkuliahan" resource={list} rowKey="id_detail" columns={[
      ...columns([['kode', 'Kode'], ['matakuliah', 'Mata kuliah'], ['nama_dosen', 'Dosen'], ['hari', 'Hari'], ['jam', 'Jam'], ['ruang', 'Ruang']]),
      { key: 'presensi', label: 'Kehadiran', render: (row) => row.hadir + ' / ' + row.pertemuan },
      { key: 'rps', label: 'RPS', render: (row) => {
        const url = publicFileUrl(row.rps_url)
        return url ? <a href={url} target="_blank" rel="noreferrer">Buka RPS</a> : '—'
      } },
      { key: 'actions', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" onClick={() => setSelected(row)}>Lihat presensi</Button> },
    ]} />
    {selected && <>
      <h2>Presensi · {selected.matakuliah}</h2>
      <ApiTable caption="Presensi per pertemuan" resource={attendance} rowKey="id_presensi"
        columns={columns([['pertemuan_ke', 'Pertemuan'], ['tanggal_pertemuan', 'Tanggal'], ['status_hadir', 'Status']])} />
    </>}
  </>
}

// Menampilkan riwayat nilai dan ringkasan akademik dari endpoint transkrip.
function Transcript({ request }) {
  const transcript = useResource(request, '/transkrip')
  return <>
    {transcript.data && <p>Total SKS {transcript.data.total_sks} · IPK {transcript.data.ipk}</p>}
    <ApiTable caption="Transkrip Nilai" resource={transcript} rowKey={gradeKey}
      columns={[...grades, { key: 'tahun_ambil', label: 'Tahun ambil' }]} />
  </>
}

// Menampilkan tagihan dan menyediakan unduhan dokumen dari API.
function Bills({ request }) {
  const bill = useResource(request, '/tagihan')
  const action = useAcademicAction()
  const items = bill.data?.data
  return <>
    <ResourceFeedback resource={bill} />
    <ActionFeedback action={action} />
    {bill.data && !items && <EmptyState title="Tagihan belum tersedia" description={bill.data.message} />}
    {items && <>
      <p>{semesterLabel(bill.data.semester)} · {items.status_bayar}</p>
      <ApiTable caption="Rincian Tagihan" resource={bill} rows={items.items} rowKey="item" columns={[
        { key: 'item', label: 'Komponen' }, { key: 'jumlah', label: 'Jumlah', render: (row) => currency.format(row.jumlah) },
      ]} />
      <p>Total {currency.format(items.total_utang)} · Terbayar {currency.format(items.terbayar)}
        {' · Sisa '}{currency.format(items.harus_dibayar)}</p>
      <p>Jatuh tempo {items.jatuh_tempo} · Pelunasan {items.jatuh_tempo_pelunasan}</p>
      <p>{items.catatan}</p>
      <Button busy={action.busy} onClick={() =>
        action.run(downloadPdf(request, '/tagihan/download', 'tagihan.pdf'))}>Unduh PDF Tagihan</Button>
    </>}
  </>
}

// Menyajikan riwayat pengajuan PKM dari resource yang telah dimuat.
function ActivityHistory({ resource }) {
  return <ApiTable caption="Riwayat Pengajuan PKM" resource={resource} rowKey="id_pengajuan" columns={[
    ...columns([['nama_kegiatan', 'Kegiatan'], ['tanggal_kegiatan', 'Tanggal'], ['poin_diajukan', 'Poin diajukan'],
      ['status_pengajuan', 'Status']]),
    { key: 'category', label: 'Kategori', render: (item) => item.kategori?.nama_kategori },
    { key: 'proof', label: 'Bukti', render: (item) => item.file_bukti ? 'Terunggah' : '—' },
  ]} />
}

// Menampilkan ringkasan kategori dan riwayat kegiatan mahasiswa.
function Activity({ request }) {
  const points = useResource(request, '/pkm')
  const history = useResource(request, '/pkm/pengajuan')
  return <>
    <Link className="button button--primary" to="/keaktifan/pengajuan">Ajukan kegiatan</Link>
    {points.data && <p>Total poin {points.data.total_poin}</p>}
    <ApiTable caption="Poin per kategori" resource={points} rowKey="id_kategori" columns={
      columns([['kode', 'Kode'], ['nama', 'Kategori'], ['poin_minimal', 'Poin minimal'], ['poin', 'Poin']])} />
    <ActivityHistory resource={history} />
  </>
}

// Mengelola formulir pengajuan PKM dan menyegarkan riwayat setelah pengiriman.
function Proposal({ request }) {
  const categories = useResource(request, '/pkm')
  const history = useResource(request, '/pkm/pengajuan')
  const action = useAcademicAction()
  return <>
    <ResourceFeedback resource={categories} />
    <ActionFeedback action={action} />
    {categories.data && <form onSubmit={(event) => {
      // Mengumpulkan nilai dan berkas bukti sebagai FormData untuk pengajuan PKM.
      event.preventDefault()
      const form = event.currentTarget
      const data = new FormData(form)
      if (!data.get('bukti')?.size) data.delete('bukti')
      void action.run(() => request('/pkm/pengajuan', { method: 'POST', body: data }),
        () => { form.reset(); history.reload() })
    }}>
      <Choice label="Kategori PKM" name="id_kategori" items={categories.data.data}
        id="id_kategori" display={(item) => item.nama} required />
      <FormField label="Nama kegiatan" name="nama_kegiatan" maxLength={255} required />
      <FormField label="Tanggal kegiatan" name="tanggal_kegiatan" type="date" required />
      <FormField label="Poin diajukan" name="poin_diajukan" type="number" min={1} required />
      <FormField label="Bukti" name="bukti" type="file" accept=".jpg,.jpeg,.png,.pdf" hint="JPG, PNG, atau PDF hingga 2 MB." />
      <Button type="submit" busy={action.busy}>Kirim pengajuan</Button>
    </form>}
    <ActivityHistory resource={history} />
  </>
}

// Menampilkan tugas mahasiswa serta formulir pengumpulan untuk tugas yang dipilih.
function Tasks({ request }) {
  const taskList = useResource(request, '/tugas')
  const action = useAcademicAction()
  const [selected, setSelected] = useState(null)
  return <>
    <ActionFeedback action={action} />
    {selected && <form key={selected.id_tugas} onSubmit={(event) => {
      // Mengirim jawaban mahasiswa untuk tugas yang sedang dipilih.
      event.preventDefault()
      const jawaban = new FormData(event.currentTarget).get('jawaban').trim()
      void action.run(() => request('/tugas/' + selected.id_tugas + '/kumpul', { method: 'POST', body: { jawaban } }),
        () => { setSelected(null); taskList.reload() })
    }}>
      <h2>{selected.judul}</h2>
      <FormField label="Jawaban" name="jawaban" defaultValue={selected.jawaban} multiline required />
      <div className="form-actions"><Button type="submit" busy={action.busy}>Kumpulkan tugas</Button>
        <Button variant="secondary" disabled={action.busy} onClick={() => setSelected(null)}>Batal</Button></div>
    </form>}
    <ApiTable caption="Tugas perkuliahan" resource={taskList} rowKey="id_tugas" columns={[
      ...columns([['nama_kelas', 'Kelas'], ['judul', 'Judul'], ['deskripsi', 'Instruksi'], ['status', 'Status'], ['jawaban', 'Jawaban']]),
      { key: 'deadline', label: 'Batas pengumpulan', render: (row) => dateTimeLabel(row.batas_pengumpulan) },
      { key: 'action', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" disabled={action.busy || new Date(row.batas_pengumpulan) < new Date()}
          onClick={() => setSelected(row)}>{row.jawaban == null ? 'Isi jawaban' : 'Ubah jawaban'}</Button> },
    ]} />
  </>
}

