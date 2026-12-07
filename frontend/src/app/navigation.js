// Navigation metadata, not academic records. Route names follow the SRS/Phase 0 plan.
export const masterModules = [
  {
    path: '/admin/users',
    title: 'User',
    description: 'Akun pengguna dan peran akses.',
    group: 'Data master',
  },
  {
    path: '/admin/fakultas',
    title: 'Fakultas',
    description: 'Induk program studi di universitas.',
    group: 'Data master',
  },
  {
    path: '/admin/prodi',
    title: 'Program Studi',
    description: 'Program studi dan keterkaitan fakultas.',
    group: 'Data master',
  },
  {
    path: '/admin/mahasiswa',
    title: 'Mahasiswa',
    description: 'Identitas, program studi, dan status mahasiswa.',
    group: 'Data master',
  },
  {
    path: '/admin/dosen',
    title: 'Dosen',
    description: 'Identitas dosen dan program studi.',
    group: 'Data master',
  },
  {
    path: '/admin/mata-kuliah',
    title: 'Mata Kuliah',
    description: 'Kode mata kuliah serta SKS akademik dan beban.',
    group: 'Data master',
  },
  {
    path: '/admin/semester',
    title: 'Periode Kuliah',
    description: 'Tahun ajaran, semester, dan periode aktif.',
    group: 'Data master',
  },
  {
    path: '/admin/kelas',
    title: 'Jadwal Kuliah',
    description: 'Kelas, pengampu, waktu, dan ruang perkuliahan.',
    group: 'Data master',
  },
]
export const academicModules = [
  { path: '/admin/tagihan', title: 'Tagihan Mahasiswa',
    description: 'Daftar dan pembentukan tagihan per periode kuliah.', group: 'Proses akademik' },
  {
    path: '/admin/kartu-studi',
    title: 'Kartu Studi (KST)',
    description: 'Pengambilan kelas mahasiswa pada periode kuliah.',
    group: 'Proses akademik',
  },
  {
    path: '/admin/tugas',
    title: 'Tugas Perkuliahan',
    description: 'Penugasan kelas dan keterkaitannya dengan peserta.',
    group: 'Proses akademik',
  },
  {
    path: '/admin/penilaian',
    title: 'Penilaian',
    description: 'Nilai peserta berdasarkan KST dan periode kuliah.',
    group: 'Proses akademik',
  },
]
export const studentModules = [
  {
    path: '/registrasi',
    title: 'Registrasi Mata Kuliah',
    description: 'Pilih mata kuliah dan kelas pada semester aktif.',
  },
  {
    path: '/kartu-studi',
    title: 'Kartu Studi',
    description: 'Daftar kelas yang diambil dan total beban studi.',
  },
  {
    path: '/hasil-studi',
    title: 'Hasil Studi',
    description: 'Nilai dan indeks prestasi semester.',
  },
  {
    path: '/jadwal-kuliah',
    title: 'Jadwal Kuliah',
    description: 'Jadwal kelas, RPS, dan kehadiran.',
  },
  {
    path: '/transkrip-nilai',
    title: 'Transkrip Nilai',
    description: 'Riwayat mata kuliah yang telah dinilai.',
  },
  {
    path: '/tugas',
    title: 'Tugas Perkuliahan',
    description: 'Tugas dari kelas yang tercatat pada KST.',
  },
  {
    path: '/tagihan',
    title: 'Tagihan',
    description: 'Rincian kewajiban pembayaran semester aktif.',
  },
  {
    path: '/keaktifan',
    title: 'Keaktifan Mahasiswa',
    description: 'Poin keaktifan dan riwayat kegiatan mahasiswa.',
  },
  {
    path: '/keaktifan/pengajuan',
    title: 'Pengajuan PKM',
    description: 'Pengajuan kegiatan dan bukti keaktifan.',
  },
].map((item) => ({ ...item, group: 'Akademik mahasiswa' }))
export const lecturerModules = [
  {
    path: '/dosen/kelas',
    title: 'Kelas Ampuan',
    description: 'Kelas yang diampu, peserta, RPS, presensi, dan penilaian.',
    group: 'Perkuliahan',
  },
]
export const passwordModule = {
  path: '/ganti-password',
  title: 'Ganti Password',
  description: 'Perubahan password akun yang sedang digunakan.',
  group: 'Akun',
}
export const portals = {
  admin: {
    label: 'Admin',
    title: 'Administrasi akademik',
    home: '/admin',
    modules: [...masterModules, ...academicModules],
  },
  mahasiswa: {
    label: 'Mahasiswa',
    title: 'Portal mahasiswa',
    home: '/',
    modules: studentModules,
  },
  dosen: { label: 'Dosen', title: 'Portal dosen', home: '/dosen', modules: lecturerModules },
}
