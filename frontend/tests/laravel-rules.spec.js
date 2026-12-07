import { expect, test } from '@playwright/test'
import { apiLogin, apiUrl, makeClass, student } from './academic-fixture.js'

test('Laravel enforces registration, account and relational constraints', async ({ request }) => {
  const admin = await apiLogin(request, 'admin')
  const member = await apiLogin(request, student)
  const semesters = (await (await admin('GET', '/admin/semester')).json()).data
  const historical = semesters.find((term) => !term.is_aktif).id_semester
  const seeded = (await (await admin('GET', '/admin/mahasiswa?q=' + student)).json()).data[0]
  const newStudent = '677700881'
  const profile = {
    nama: 'Mahasiswa Aturan Uji', email: 'rules@example.test', id_prodi: seeded.id_prodi,
    angkatan: 2026, batas_sks_maks: 1,
  }
  expect((await admin('POST', '/admin/mahasiswa', {
    nim: newStudent, ...profile, password: process.env.SIAKAD_SEED_PASSWORD,
  })).status()).toBe(201)
  const limited = await apiLogin(request, newStudent)
  const first = await makeClass(admin, 'Kelas Aturan A', '13:00-14:00')
  const overlap = await makeClass(admin, 'Kelas Aturan B', '13:30-14:30')
  const extra = await makeClass(admin, 'Kelas Aturan C', '14:30-15:30')
  const past = await makeClass(admin, 'Kelas Aturan D', '15:30-16:30')
  const readClass = async (id) => (await (await admin('GET', '/admin/kelas-kuliah')).json()).data.find((row) => row.id_kelas === id)
  const changeClass = async (id, update) => {
    const item = await readClass(id)
    const { kode_mk, nid, id_semester, nama_kelas, hari, jam, ruang, kapasitas } = item
    expect((await admin('PUT', '/admin/kelas-kuliah/' + id, {
      kode_mk, nid, id_semester, nama_kelas, hari, jam, ruang, kapasitas, ...update,
    })).status()).toBe(200)
  }
  await changeClass(first.id, { kapasitas: 1 })
  await changeClass(past.id, { id_semester: historical })
  const take = (client, id_kelas) => client('POST', '/registrasi/kelas', { id_kelas })
  const blocked = async (client, id, text) => {
    const response = await take(client, id)
    expect(response.status()).toBe(422)
    expect((await response.json()).errors.id_kelas[0]).toContain(text)
  }
  expect((await take(limited, first.id)).status()).toBe(201)
  await blocked(member, first.id, 'sudah penuh')
  await blocked(limited, overlap.id, 'Jadwal bentrok')
  await blocked(limited, extra.id, 'melebihi batas')
  await blocked(limited, past.id, 'bukan kelas pada semester aktif')
  expect((await admin('DELETE', '/admin/kelas-kuliah/' + first.id)).status()).toBe(422)
  expect((await admin('DELETE', '/admin/mata-kuliah/' + first.code)).status()).toBe(422)
  expect((await admin('PUT', '/admin/mahasiswa/' + newStudent + '/status', { aktif: false })).status()).toBe(200)
  expect((await limited('GET', '/auth/me')).status()).toBe(401)
  expect((await request.post(apiUrl + '/auth/login', { data: {
    username: newStudent, password: process.env.SIAKAD_SEED_PASSWORD,
  } })).status()).toBe(422)

  const added = await admin('POST', '/admin/user', { username: 'admin-final-uji', password: process.env.SIAKAD_SEED_PASSWORD })
  expect(added.status()).toBe(201)
  const id = (await added.json()).data.id_user
  const login = await apiLogin(request, 'admin-final-uji')
  expect((await admin('PUT', '/admin/user/' + id + '/status', { aktif: false })).status()).toBe(200)
  expect((await login('GET', '/auth/me')).status()).toBe(401)
  expect((await admin('PUT', '/admin/user/' + id + '/reset-password', { password_baru: 'QA-Rules-Only!2026' })).status()).toBe(200)
  expect((await admin('PUT', '/admin/user/' + id + '/status', { aktif: true })).status()).toBe(200)
  expect((await request.post(apiUrl + '/auth/login', { data: {
    username: 'admin-final-uji', password: 'QA-Rules-Only!2026',
  } })).status()).toBe(200)
  expect((await admin('DELETE', '/admin/user/' + id)).status()).toBe(200)
})

