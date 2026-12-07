import { useState } from 'react'
import { useAuth } from '../../auth/useAuth.js'
import { useAcademicAction, useResource } from '../../hooks/useAcademic.js'
import Button from '../../components/common/Button.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import FormField from '../../components/forms/FormField.jsx'
import {
  ActionFeedback, ApiTable, Choice, ResourceFeedback,
} from '../../components/common/AcademicData.jsx'
import { classLabel, dateTimeInput, dateTimeLabel, query, semesterLabel } from '../../utils/academic.js'

// Menggabungkan NIM dan nama untuk membedakan mahasiswa dalam daftar pilihan.
const studentLabel = (item) => item.nim + ' · ' + item.nama

// Memilih tampilan pengelolaan KST, tugas, atau nilai dari jenis modul Admin.
export default function AcademicPage({ module, kind }) {
  const { adminRequest } = useAuth()
  const Content = { kst: AdminKst, tugas: AdminTasks, nilai: AdminGrades }[kind]
  return <>
    <PageHeader eyebrow={module.group} title={module.title} description={module.description} />
    <section className="content-panel guide-section">
      <Content request={adminRequest} />
    </section>
  </>
}

// Memuat pilihan semester dan data KST, lalu mengelola kelas yang diambil mahasiswa.
function AdminKst({ request }) {
  const [nim, setNim] = useState('')
  const [semester, setSemester] = useState('')
  const [remove, setRemove] = useState(null)
  const action = useAcademicAction()
  const students = useResource(request, 'mahasiswa')
  const terms = useResource(request, 'semester')
  const kst = useResource(request, nim ? query('kst', semester ? { nim, id_semester: semester } : { nim }) : null)
  const selectedTerm = kst.data?.semester
  const suggestedTerm = terms.data?.data.find((term) =>
    semester ? String(term.id_semester) === semester : term.is_aktif
  )
  const classTerm = selectedTerm ?? suggestedTerm
  const classes = useResource(request, nim && classTerm?.is_aktif
    ? query('kelas-kuliah', { id_semester: classTerm.id_semester }) : null)
  // Memuat ulang KST dan daftar kelas agar perubahan pengambilan terlihat di keduanya.
  const reload = () => { kst.reload(); classes.reload() }
  return <>
    <ResourceFeedback resource={students} />
    <ResourceFeedback resource={terms} />
    <Choice label="Mahasiswa" items={students.data?.data} id="nim" display={studentLabel}
      value={nim} onChange={(e) => setNim(e.target.value)} disabled={action.busy} />
    <Choice label="Periode Kuliah" items={terms.data?.data} id="id_semester" display={semesterLabel}
      prompt="Semester aktif" value={semester} onChange={(e) => setSemester(e.target.value)} disabled={action.busy} />
    <ActionFeedback action={action} />
    {kst.data && <p>{semesterLabel(selectedTerm)} · SKS akademik {kst.data.total_sksa} · SKS beban {kst.data.total_sksb}
      {' · Batas SKS '}{kst.data.mahasiswa.batas_sks_maks}</p>}
    <ResourceFeedback resource={classes} />
    {selectedTerm?.is_aktif && classes.data && <form onSubmit={(e) => {
      // Membaca NIM dan kelas dari formulir KST sebelum mengirim pendaftaran.
      e.preventDefault()
      const form = e.currentTarget
      const id_kelas = Number(new FormData(form).get('id_kelas'))
      void action.run(() => request('kst', { method: 'POST', body: { nim, id_kelas } }), reload)
    }}>
      <Choice label="Kelas tersedia" name="id_kelas" id="id_kelas" items={classes.data.data} required
        display={(item) => classLabel(item) + ' · ' + item.hari + ' ' + item.jam + ' · ' + item.sisa_kursi + ' kursi'} />
      <Button type="submit" busy={action.busy}>Tambah ke KST</Button>
    </form>}
    {nim && <ApiTable caption="Kartu Studi Mahasiswa" resource={kst} rowKey="id_detail" columns={[
      { key: 'kode', label: 'Kode' }, { key: 'matakuliah', label: 'Kelas' }, { key: 'sks', label: 'SKS' },
      { key: 'hari', label: 'Hari' }, { key: 'jam', label: 'Jam' }, { key: 'ruang', label: 'Ruang' },
      { key: 'status_ambil', label: 'Status' }, { key: 'nilai_huruf', label: 'Nilai' },
      { key: 'action', label: 'Tindakan', render: (item) => selectedTerm?.is_aktif &&
        <Button variant="secondary" disabled={action.busy} onClick={() => setRemove(item)}>Hapus dari KST</Button> },
    ]} />}
    <ConfirmDialog open={Boolean(remove)} title="Hapus kelas dari KST?" description={remove?.matakuliah ?? ''}
      confirmLabel="Hapus" onClose={() => setRemove(null)} onConfirm={() => {
        // Menghapus kelas yang dipilih dari KST dan memuat kembali daftar terkait.
        const id = remove.id_detail
        setRemove(null)
        void action.run(() => request('kst/' + id, { method: 'DELETE' }), reload)
      }} />
  </>
}

// Mengelola tugas kelas dan mencatat pengumpulan untuk peserta yang dipilih.
function AdminTasks({ request }) {
  const [semester, setSemester] = useState('')
  const [classId, setClassId] = useState('')
  const [editor, setEditor] = useState(null)
  const [remove, setRemove] = useState(null)
  const [selected, setSelected] = useState(null)
  const action = useAcademicAction()
  const options = useResource(request, 'kelas-kuliah/opsi')
  const classes = useResource(request, semester ? query('kelas-kuliah', { id_semester: semester }) : 'kelas-kuliah')
  const tasks = useResource(request, classId ? query('tugas', { id_kelas: classId }) : 'tugas')
  const participants = useResource(request, selected ? 'tugas/' + selected.id_tugas + '/peserta' : null)
  // Menyusun data tugas dan memilih POST untuk tugas baru atau PUT untuk tugas yang diedit.
  function save(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const body = {
      judul: form.get('judul').trim(), deskripsi: form.get('deskripsi').trim(),
      batas_pengumpulan: new Date(form.get('batas_pengumpulan')).toISOString(),
    }
    const taskId = editor.id_tugas
    if (!taskId) body.id_kelas = Number(form.get('id_kelas'))
    void action.run(() => request(taskId ? 'tugas/' + taskId : 'tugas', { method: taskId ? 'PUT' : 'POST', body }),
      () => { setEditor(null); tasks.reload(); participants.reload() })
  }
  return <>
    <ResourceFeedback resource={options} />
    <ResourceFeedback resource={classes} />
    <Choice label="Periode pilihan kelas" items={options.data?.data.semester} id="id_semester"
      display={semesterLabel} prompt="Semester aktif" value={semester} disabled={action.busy}
      onChange={(e) => { setSemester(e.target.value); setClassId(''); setEditor(null); setSelected(null) }} />
    <Choice label="Filter kelas" items={classes.data?.data} id="id_kelas" display={classLabel}
      prompt="Semua tugas" value={classId} disabled={action.busy}
      onChange={(e) => { setClassId(e.target.value); setSelected(null); setEditor(null) }} />
    <ActionFeedback action={action} />
    {classes.data && <Button onClick={() => setEditor({})} disabled={action.busy || !classes.data.data.length}>Tambah tugas</Button>}
    {editor && <form key={editor.id_tugas ?? 'new'} onSubmit={save}>
      <h2>{editor.id_tugas ? 'Ubah tugas' : 'Tambah tugas'}</h2>
      {!editor.id_tugas && <Choice label="Kelas tugas" name="id_kelas" items={classes.data?.data} id="id_kelas"
        display={classLabel} defaultValue={classId} required />}
      <FormField label="Judul" name="judul" defaultValue={editor.judul} maxLength={255} required />
      <FormField label="Deskripsi" name="deskripsi" defaultValue={editor.deskripsi} multiline />
      <FormField label="Batas pengumpulan" name="batas_pengumpulan" type="datetime-local"
        defaultValue={dateTimeInput(editor.batas_pengumpulan)} required />
      <div className="form-actions"><Button type="submit" busy={action.busy}>Simpan</Button>
        <Button variant="secondary" onClick={() => setEditor(null)} disabled={action.busy}>Batal</Button></div>
    </form>}
    <ApiTable caption="Tugas perkuliahan" resource={tasks} rowKey="id_tugas" columns={[
      { key: 'nama_kelas', label: 'Kelas' }, { key: 'judul', label: 'Judul' }, { key: 'deskripsi', label: 'Deskripsi' },
      { key: 'batas', label: 'Batas pengumpulan', render: (item) => dateTimeLabel(item.batas_pengumpulan) },
      { key: 'jumlah_pengumpulan', label: 'Terkumpul' },
      { key: 'actions', label: 'Tindakan', render: (item) => <div className="form-actions">
        <Button variant="secondary" disabled={action.busy} onClick={() => setEditor(item)}>Ubah</Button>
        <Button variant="secondary" disabled={action.busy} onClick={() => setRemove(item)}>Hapus</Button>
        <Button variant="secondary" onClick={() => setSelected(item)}>Peserta</Button>
      </div> },
    ]} />
    {selected && <>
      <h2>Peserta · {participants.data?.tugas.judul ?? selected.judul}</h2>
      <ApiTable caption="Pengumpulan peserta" resource={participants} rowKey="id_detail" columns={[
        { key: 'nim', label: 'NIM' }, { key: 'nama', label: 'Mahasiswa' }, { key: 'status', label: 'Status' },
        { key: 'jawaban', label: 'Jawaban' }, { key: 'tanggal', label: 'Dikumpulkan', render: (item) => dateTimeLabel(item.tanggal_kumpul) },
      ]} />
      {participants.data && <form key={selected.id_tugas} onSubmit={(e) => {
        // Mencatat pengumpulan peserta untuk tugas yang sedang dibuka.
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const body = { id_detail: Number(data.get('id_detail')), jawaban: data.get('jawaban').trim() || null }
        void action.run(() => request('tugas/' + selected.id_tugas + '/pengumpulan', { method: 'POST', body }),
          () => { participants.reload(); tasks.reload() })
      }}>
        <Choice label="Peserta untuk dicatat" name="id_detail" items={participants.data.data.filter((p) => p.status === 'Belum Dikumpulkan')}
          id="id_detail" display={studentLabel} required />
        <FormField label="Jawaban peserta" name="jawaban" multiline />
        <Button type="submit" busy={action.busy}>Catat pengumpulan</Button>
      </form>}
    </>}
    <ConfirmDialog open={Boolean(remove)} title="Hapus tugas?" description={remove?.judul ?? ''}
      confirmLabel="Hapus" onClose={() => setRemove(null)} onConfirm={() => {
        // Menghapus tugas yang dikonfirmasi dan memperbarui daftar tugas.
        const taskId = remove.id_tugas
        setRemove(null)
        void action.run(() => request('tugas/' + taskId, { method: 'DELETE' }), () => {
          if (selected?.id_tugas === taskId) setSelected(null)
          tasks.reload()
        })
      }} />
  </>
}

// Menampilkan peserta kelas dan mengirim pembaruan nilai huruf ke Laravel.
function AdminGrades({ request }) {
  const [semester, setSemester] = useState('')
  const [classId, setClassId] = useState('')
  const [entry, setEntry] = useState(null)
  const action = useAcademicAction()
  const options = useResource(request, 'kelas-kuliah/opsi')
  const classes = useResource(request, semester ? query('kelas-kuliah', { id_semester: semester }) : 'kelas-kuliah')
  const grades = useResource(request, classId ? query('nilai', { id_kelas: classId }) : null)
  return <>
    <ResourceFeedback resource={options} /><ResourceFeedback resource={classes} />
    <Choice label="Periode Kuliah" items={options.data?.data.semester} id="id_semester" display={semesterLabel}
      prompt="Semester aktif" value={semester} disabled={action.busy}
      onChange={(e) => { setSemester(e.target.value); setClassId(''); setEntry(null) }} />
    <Choice label="Kelas penilaian" items={classes.data?.data} id="id_kelas" display={classLabel}
      value={classId} disabled={action.busy} onChange={(e) => { setClassId(e.target.value); setEntry(null) }} />
    <ActionFeedback action={action} />
    {entry && <form key={entry.id_detail} onSubmit={(e) => {
      // Membaca nilai huruf dan menyimpannya untuk peserta yang dipilih.
      e.preventDefault()
      const nilai_huruf = new FormData(e.currentTarget).get('nilai_huruf')
      void action.run(() => request('nilai/' + entry.id_detail, { method: 'PUT', body: { nilai_huruf } }),
        () => { setEntry(null); grades.reload() })
    }}>
      <h2>Nilai {entry.nama}</h2>
      <FormField label="Nilai huruf" name="nilai_huruf" defaultValue={entry.nilai_huruf ?? ''} required>
        <option value="">Pilih nilai</option>
        {['A', 'AB', 'B', 'BC', 'C', 'D', 'E'].map((grade) => <option key={grade}>{grade}</option>)}
      </FormField>
      <div className="form-actions"><Button type="submit" busy={action.busy}>Simpan nilai</Button>
        <Button variant="secondary" disabled={action.busy} onClick={() => setEntry(null)}>Batal</Button></div>
    </form>}
    {grades.data && <p>{grades.data.kelas.nama_kelas} · {semesterLabel(grades.data.kelas)} · {grades.data.kelas.sks} SKS</p>}
    {classId && <ApiTable caption="Daftar nilai peserta" resource={grades} rowKey="id_detail" columns={[
      { key: 'nim', label: 'NIM' }, { key: 'nama', label: 'Mahasiswa' }, { key: 'status_ambil', label: 'Status' },
      { key: 'nilai_huruf', label: 'Nilai' }, { key: 'bobot', label: 'Bobot' },
      { key: 'angka_kualitas', label: 'Angka kualitas' },
      { key: 'actions', label: 'Tindakan', render: (row) =>
        <Button variant="secondary" disabled={action.busy} onClick={() => setEntry(row)}>Ubah nilai</Button> },
    ]} />}
  </>
}

