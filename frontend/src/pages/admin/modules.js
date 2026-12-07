// Membuat definisi isian yang bisa dipakai berbagai halaman data master.
const field = (key, label, props = {}) => ({ key, label, ...props })
// Membuat definisi isian angka sekaligus batas nilainya.
const number = (key, label, min, max) => field(key, label, { type: 'number', min, max })
// Mendefinisikan isian identitas yang hanya dapat dimasukkan ketika data dibuat.
const id = (key, label) => field(key, label, { createOnly: true, maxLength: 20 })
const password = field('password', 'Password awal', { type: 'password', minLength: 8, createOnly: true, optional: true })
const prodi = field('id_prodi', 'Program Studi', { source: 'program-studi', optionKey: 'id_prodi', optionLabel: 'nama_prodi' })
const name = field('nama', 'Nama', { maxLength: 255 })
const email = field('email', 'Email', { type: 'email', maxLength: 255 })
// Mengubah nilai status akun atau semester menjadi label yang dibaca pengguna.
const active = (value) => value ? 'Aktif' : 'Nonaktif'

export const masterModules = {
  '/admin/fakultas': {
    endpoint: 'fakultas', key: 'id_fakultas',
    fields: [field('nama_fakultas', 'Nama Fakultas', { maxLength: 255 })],
  },
  '/admin/prodi': {
    endpoint: 'program-studi', key: 'id_prodi',
    fields: [
      field('nama_prodi', 'Nama Program Studi', { maxLength: 255 }),
      field('jenjang', 'Jenjang', { maxLength: 10 }),
      field('id_fakultas', 'Fakultas', { source: 'fakultas', optionKey: 'id_fakultas', optionLabel: 'nama_fakultas' }),
    ],
  },
  '/admin/mata-kuliah': {
    endpoint: 'mata-kuliah', key: 'kode_mk',
    fields: [id('kode_mk', 'Kode MK'), field('nama_mk', 'Nama Mata Kuliah'), prodi,
      number('sks_akademik', 'SKS Akademik', 0, 6), number('sks_beban', 'SKS Beban', 0, 8)],
  },
  '/admin/semester': {
    endpoint: 'semester', key: 'id_semester', semester: true,
    fields: [field('tahun_ajaran', 'Tahun Ajaran', { pattern: '[0-9]{4}/[0-9]{4}', placeholder: '2026/2027' }),
      field('periode', 'Periode', { options: [[1, 'Gasal'], [2, 'Genap'], [3, 'Antara']] })],
  },
  '/admin/mahasiswa': {
    endpoint: 'mahasiswa', key: 'nim', account: true,
    fields: [id('nim', 'NIM'), name, email, prodi, number('angkatan', 'Angkatan', 2000, 2100),
      number('batas_sks_maks', 'Batas SKS', 1, 30), password],
  },
  '/admin/dosen': {
    endpoint: 'dosen', key: 'nid', account: true, fields: [id('nid', 'NID'), name, email, prodi, password],
  },
  '/admin/kelas': {
    endpoint: 'kelas-kuliah', key: 'id_kelas', classSchedule: true,
    fields: [
      field('nama_kelas', 'Nama Kelas', { maxLength: 255 }),
      field('kode_mk', 'Mata Kuliah', { optionGroup: 'mata_kuliah', optionKey: 'kode_mk', optionLabel: 'nama_mk' }),
      field('nid', 'Dosen', { optionGroup: 'dosen', optionKey: 'nid', optionLabel: 'nama' }),
      field('id_semester', 'Periode Kuliah', { optionGroup: 'semester', optionKey: 'id_semester', optionLabel: (s) => s.tahun_ajaran + ' / ' + s.periode }),
      field('hari', 'Hari', { options: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day) => [day, day]) }),
      field('jam', 'Jam', { pattern: '[0-9]{2}:[0-9]{2}-[0-9]{2}:[0-9]{2}', placeholder: '08:00-09:40' }),
      field('ruang', 'Ruang', { maxLength: 50 }), number('kapasitas', 'Kapasitas', 1),
    ],
  },
  '/admin/users': {
    endpoint: 'user', key: 'id_user', account: true, userAccounts: true,
    fields: [field('username', 'Username', { maxLength: 50 }), { ...password, optional: false }],
  },
}

// Mengubah data referensi menjadi pasangan nilai dan label untuk pilihan formulir.
export function optionsFor(field, lookups) {
  if (field.options) return field.options
  const group = field.source || field.optionGroup
  if (!group) return undefined
  return (lookups[group] ?? []).map((row) => [
    row[field.optionKey],
    typeof field.optionLabel === 'function' ? field.optionLabel(row) : row[field.optionLabel],
  ])
}

// Menyusun kolom status berdasarkan konfigurasi modul yang sedang ditampilkan.
export function statusColumn(spec) {
  if (spec.semester) return { key: 'status', label: 'Status', render: (row) => active(row.is_aktif) }
  if (spec.account) return { key: 'status', label: 'Status', render: (row) => active(row.user?.is_aktif ?? row.is_aktif) }
}

