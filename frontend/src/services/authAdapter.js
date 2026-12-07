import { ApiError } from './http.js'

export const roles = ['admin', 'mahasiswa', 'dosen']

// Memeriksa profil dari Laravel dan membentuk data pengguna yang dibutuhkan oleh portal.
export function adaptUser(payload) {
  const user = payload?.user
  if (!user || typeof user.username !== 'string' || !user.username.trim()) {
    throw new ApiError(502, 'Profil akun tidak sesuai dengan format API yang diharapkan.')
  }
  if (!roles.includes(user.role)) throw new ApiError(403, 'Peran akun tidak didukung.')
  const profile = user.profil
  const period = user.semester_aktif
  return {
    id: user.id_user,
    username: user.username,
    role: user.role,
    name: profile?.nama || user.username,
    identifier: user.role === 'mahasiswa' ? profile?.nim : profile?.nid,
    program: profile?.prodi,
    faculty: profile?.fakultas,
    creditLimit: profile?.batas_sks_maks,
    period: period ? { term: period.periode, year: period.tahun_ajaran } : null,
  }
}

// Memeriksa respons login lalu mengambil token dan profil dalam bentuk yang dipakai frontend.
export function adaptLogin(payload) {
  if (typeof payload?.token !== 'string' || !payload.token || /\s/.test(payload.token)) {
    throw new ApiError(502, 'Token tidak tersedia atau formatnya tidak sesuai.')
  }
  return { token: payload.token, user: adaptUser(payload) }
}
