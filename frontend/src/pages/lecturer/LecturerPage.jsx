import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import { useAcademicAction, useResource } from '../../hooks/useAcademic.js'
import { ActionFeedback, ApiTable, ResourceFeedback } from '../../components/common/AcademicData.jsx'
import Button from '../../components/common/Button.jsx'
import FormField from '../../components/forms/FormField.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { publicFileUrl } from '../../utils/publicFile.js'

const attendanceOptions = ['Hadir', 'Izin', 'Sakit', 'Alpa']
const grades = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E']

// Membentuk tautan RPS dari alamat berkas yang diizinkan.
function RpsLink({ value }) {
  const url = publicFileUrl(value)
  return url ? <a href={url} target="_blank" rel="noreferrer">Buka RPS</a> : 'Belum tersedia'
}

// Menampilkan daftar kelas dosen atau detail kelas berdasarkan rute yang dibuka.
export default function LecturerPage({ detail = false }) {
  const { apiRequest } = useAuth()
  const { id } = useParams()
  const classes = useResource(apiRequest, '/dosen/kelas')
  const selected = classes.data?.data.find((item) => String(item.id_kelas) === id)

  return <>
    <PageHeader eyebrow="Perkuliahan" title={detail ? 'Detail Kelas Ampuan' : 'Kelas Ampuan'}
      description={detail ? 'Peserta, RPS, presensi, dan nilai.' : 'Kelas yang Anda ampu pada semester aktif.'} />
    <section className="content-panel guide-section">
      {detail ? <>
        <Link to="/dosen/kelas">Kembali ke kelas ampuan</Link>
        <ResourceFeedback resource={classes} />
        <ClassDetail key={id} id={id} selected={selected} request={apiRequest} reloadClasses={classes.reload} />
      </> : <ApiTable caption="Daftar Kelas Ampuan" resource={classes} rowKey="id_kelas" columns={[
        { key: 'kode', label: 'Kode kelas' }, { key: 'nama_kelas', label: 'Nama kelas' },
        { key: 'hari', label: 'Hari' }, { key: 'jam', label: 'Jam' }, { key: 'ruang', label: 'Ruang' },
        { key: 'jumlah_mahasiswa', label: 'Peserta' },
        { key: 'rps_url', label: 'RPS', render: (row) => <RpsLink value={row.rps_url} /> },
        { key: 'detail', label: 'Tindakan', render: (row) =>
          <Link className="button button--secondary" to={'/dosen/kelas/' + row.id_kelas}>Lihat detail</Link> },
      ]} />}
    </section>
  </>
}

// Mengelola peserta, unggahan RPS, presensi, dan nilai untuk kelas dengan id yang dipilih.
function ClassDetail({ id, selected, request, reloadClasses }) {
  const base = '/dosen/kelas/' + encodeURIComponent(id)
  const participants = useResource(request, base + '/mahasiswa')
  const upload = useAcademicAction()
  const attendance = useAcademicAction()
  const grading = useAcademicAction()
  const [rpsUrl, setRpsUrl] = useState(null)
  const [marks, setMarks] = useState({})
  const [gradeEntry, setGradeEntry] = useState(null)
  const [message, setMessage] = useState('')
  const [fileError, setFileError] = useState('')

  if (!participants.data) return <ResourceFeedback resource={participants} />
  const rows = participants.data.data

  // Mengambil file dari formulir dan mengirimkannya ke endpoint RPS dalam FormData.
  function uploadRps(event) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    const file = body.get('rps')
    if (!file?.size || file.size > 5 * 1024 * 1024 ||
      !file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) {
      setFileError('Pilih berkas PDF dengan ukuran maksimal 5 MB.')
      return
    }
    setFileError('')
    void upload.run(() => request(base + '/rps', { method: 'POST', body }), (result) => {
      setRpsUrl(result.data.rps_url)
      form.reset()
      reloadClasses()
    })
  }

  // Menyusun data presensi dari formulir dan mengirimkannya untuk kelas aktif.
  function saveAttendance(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const presensi = rows.filter((row) => marks[row.id_detail]).map((row) => ({
      id_detail: row.id_detail, status_hadir: marks[row.id_detail],
    }))
    if (!presensi.length) {
      setMessage('Pilih status kehadiran untuk setidaknya satu peserta.')
      return
    }
    setMessage('')
    const body = { pertemuan_ke: Number(values.get('pertemuan_ke')), tanggal_pertemuan: values.get('tanggal_pertemuan'), presensi }
    void attendance.run(() => request(base + '/presensi', { method: 'POST', body }), () => {
      setMarks({})
      participants.reload()
    })
  }

  return <>
    <h2>{selected?.nama_kelas ?? 'Peserta kelas ' + id}</h2>
    {selected && <p>{selected.kode} · {selected.hari} {selected.jam} · {selected.ruang} · {selected.jumlah_mahasiswa} peserta</p>}
    <form onSubmit={uploadRps}>
      <h3>Rencana Pembelajaran Semester</h3>
      <p><RpsLink value={rpsUrl ?? selected?.rps_url} /></p>
      <ActionFeedback action={upload} />
      <FormField label="File RPS" name="rps" type="file" accept=".pdf,application/pdf"
        required disabled={upload.busy} hint="PDF, maksimal 5 MB." error={fileError} />
      <Button type="submit" busy={upload.busy}>Unggah RPS</Button>
    </form>
    <ActionFeedback action={grading} />
    {gradeEntry && <form key={gradeEntry.id_detail} onSubmit={(event) => {
      // Mengirim nilai huruf untuk detail KST peserta yang sedang diedit.
      event.preventDefault()
      const nilai_huruf = new FormData(event.currentTarget).get('nilai_huruf')
      void grading.run(() => request('/dosen/detail/' + gradeEntry.id_detail + '/nilai', {
        method: 'PUT', body: { nilai_huruf },
      }), () => { setGradeEntry(null); participants.reload() })
    }}>
      <h3>Nilai {gradeEntry.nama}</h3>
      <FormField label="Nilai huruf" name="nilai_huruf" defaultValue={gradeEntry.nilai_huruf ?? ''} required>
        <option value="">Pilih nilai</option>
        {grades.map((grade) => <option key={grade}>{grade}</option>)}
      </FormField>
      <div className="form-actions">
        <Button type="submit" busy={grading.busy}>Simpan nilai</Button>
        <Button variant="secondary" disabled={grading.busy} onClick={() => setGradeEntry(null)}>Batal</Button>
      </div>
    </form>}
    <ApiTable caption="Peserta dan nilai" resource={participants} rowKey="id_detail" columns={[
      { key: 'nim', label: 'NIM' }, { key: 'nama', label: 'Mahasiswa' },
      { key: 'nilai_huruf', label: 'Nilai' }, { key: 'bobot', label: 'Bobot' },
      { key: 'angka_kualitas', label: 'Angka kualitas' }, { key: 'jumlah_presensi', label: 'Presensi tercatat' },
      { key: 'action', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" disabled={grading.busy} onClick={() => setGradeEntry(row)}>Ubah nilai</Button> },
    ]} />
    {rows.length > 0 && <form onSubmit={saveAttendance}>
      <h3>Catat atau perbarui presensi</h3>
      <p>Pilih status hanya untuk peserta yang ingin dicatat. Untuk memperbarui, masukkan kembali nomor pertemuan yang sama. Status lama tidak dimuat pada formulir ini.</p>
      <ActionFeedback action={attendance} />
      {message && <p className="field-error" role="alert">{message}</p>}
      <FormField label="Pertemuan ke" name="pertemuan_ke" type="number" min={1} step={1} required disabled={attendance.busy} />
      <FormField label="Tanggal pertemuan" name="tanggal_pertemuan" type="date" required disabled={attendance.busy} />
      <ApiTable caption="Isian presensi peserta" resource={participants} rowKey="id_detail" columns={[
        { key: 'nim', label: 'NIM' }, { key: 'nama', label: 'Mahasiswa' },
        { key: 'status', label: 'Status presensi', render: (row) =>
          <FormField label={'Status ' + row.nim} value={marks[row.id_detail] ?? ''} disabled={attendance.busy}
            onChange={(event) => setMarks({ ...marks, [row.id_detail]: event.target.value })}>
            <option value="">Biarkan tanpa perubahan</option>
            {attendanceOptions.map((status) => <option key={status}>{status}</option>)}
          </FormField> },
      ]} />
      <Button type="submit" busy={attendance.busy}>Simpan presensi</Button>
    </form>}
  </>
}

