// Memilih pesan validasi atau kesalahan API yang dapat dibaca pengguna.
export function errorText(error) {
  const fields = Object.values(error?.fields ?? {}).flat().filter(Boolean)
  return fields.join(' ') || error?.message
}

export const semesterLabel = (item) => item ? item.tahun_ajaran + ' / ' + item.periode : '—'
export const classLabel = (item) => item.kode_kelas + ' · ' + item.nama_kelas
export const query = (path, params) => path + '?' + new URLSearchParams(params)

// Menyiapkan nilai tanggal dan waktu agar cocok dengan format kontrol formulir.
export function dateTimeInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

// Memformat waktu akademik untuk dibaca di halaman atau tabel.
export function dateTimeLabel(value) {
  const date = new Date(value)
  return value && !Number.isNaN(date.getTime()) ? date.toLocaleString('id-ID') : '—'
}

