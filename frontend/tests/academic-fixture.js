import { expect } from '@playwright/test'

export const apiUrl = process.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
export const student = '672024001'

export async function apiLogin(request, username) {
  const res = await request.post(apiUrl + '/auth/login', {
    data: { username, password: process.env.SIAKAD_SEED_PASSWORD }, headers: { Accept: 'application/json' },
  })
  expect(res.status()).toBe(200)
  const { token } = await res.json()
  return async (method, path, data) => request.fetch(apiUrl + path, {
    method, data, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
  })
}

export async function browserLogin(page, username) {
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(process.env.SIAKAD_SEED_PASSWORD)
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page.getByRole('navigation')).toBeVisible()
}

export async function makeClass(admin, label, time = '21:00-22:00') {
  const options = (await (await admin('GET', '/admin/kelas-kuliah/opsi')).json()).data
  const mahasiswa = (await (await admin('GET', '/admin/mahasiswa?q=' + student)).json()).data[0]
  const code = 'QA' + Date.now().toString().slice(-10) + label.slice(-1)
  const mk = await admin('POST', '/admin/mata-kuliah', {
    kode_mk: code, nama_mk: label + ' MK', id_prodi: mahasiswa.id_prodi, sks_akademik: 1, sks_beban: 1,
  })
  expect(mk.status()).toBe(201)
  const result = await admin('POST', '/admin/kelas-kuliah', {
    kode_mk: code, nid: options.dosen[0].nid, id_semester: options.semester.find((s) => s.is_aktif).id_semester,
    nama_kelas: label, hari: 'Sabtu', jam: time, ruang: 'UJI', kapasitas: 25,
  })
  expect(result.status()).toBe(201)
  return { code, id: (await result.json()).data.id_kelas }
}

export function futureDeadline(days = 7) {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 16)
}

