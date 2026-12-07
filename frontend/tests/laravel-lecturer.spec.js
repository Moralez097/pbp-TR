import { expect, test } from '@playwright/test'
import { apiLogin, apiUrl, browserLogin, makeClass, student } from './academic-fixture.js'

const uploadPdf = { name: 'rps-uji.pdf', mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n') }
const date = '2026-12-01'

async function fileAs(request, username, classId, file = uploadPdf) {
  const login = await request.post(apiUrl + '/auth/login', { data: { username, password: process.env.SIAKAD_SEED_PASSWORD } })
  expect(login.status()).toBe(200)
  const { token } = await login.json()
  return request.post(apiUrl + '/dosen/kelas/' + classId + '/rps', {
    multipart: { rps: file }, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
  })
}

test('Dosen manages assigned classes and other roles see persisted RPS, attendance and grades', async ({ page, request }) => {
  const admin = await apiLogin(request, 'admin')
  const member = await apiLogin(request, student)
  const teacher = await apiLogin(request, 'dosen1')
  const other = await apiLogin(request, 'dosen2')
  const label = 'Kelas Uji Ampuan Dosen'
  const { id } = await makeClass(admin, label, '17:00-18:00')
  const registered = await admin('POST', '/admin/kst', { nim: student, id_kelas: id })
  expect(registered.status()).toBe(201)
  const detail = (await registered.json()).data.id_detail
  const own = '/dosen/kelas/' + id
  expect((await (await other('GET', '/dosen/kelas')).json()).data.some((row) => row.id_kelas === id)).toBe(false)
  expect((await other('GET', own + '/mahasiswa')).status()).toBe(404)
  expect((await admin('GET', own + '/mahasiswa')).status()).toBe(403)
  expect((await member('GET', '/dosen/kelas')).status()).toBe(403)
  expect((await fileAs(request, 'dosen2', id)).status()).toBe(404)
  expect((await fileAs(request, 'dosen1', id, { name: 'bukan.pdf', mimeType: 'text/plain', buffer: Buffer.from('teks') })).status()).toBe(422)
  expect((await fileAs(request, 'dosen1', id, { ...uploadPdf, buffer: Buffer.concat([uploadPdf.buffer, Buffer.alloc(5 * 1024 * 1024)]) })).status()).toBe(422)
  const attendance = (id_detail) => ({ pertemuan_ke: 1, tanggal_pertemuan: date, presensi: [{ id_detail, status_hadir: 'Hadir' }] })
  expect((await other('POST', own + '/presensi', attendance(detail))).status()).toBe(404)
  expect((await teacher('POST', own + '/presensi', attendance(999999))).status()).toBe(422)
  expect((await other('PUT', '/dosen/detail/' + detail + '/nilai', { nilai_huruf: 'A' })).status()).toBe(404)
  expect((await teacher('PUT', '/dosen/detail/' + detail + '/nilai', { nilai_huruf: 'X' })).status()).toBe(422)

  await browserLogin(page, 'dosen1')
  await page.getByRole('navigation').getByRole('link', { name: 'Kelas Ampuan', exact: true }).click()
  await page.getByRole('row').filter({ hasText: label }).getByRole('link', { name: 'Lihat detail' }).click()
  await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible()
  await page.getByLabel(/File RPS/).setInputFiles(uploadPdf)
  await page.getByRole('button', { name: 'Unggah RPS' }).click()
  await expect(page.getByText('RPS berhasil diunggah', { exact: true })).toBeVisible()
  const originalRps = await page.getByRole('link', { name: 'Buka RPS' }).getAttribute('href')
  await page.getByLabel(/File RPS/).setInputFiles(uploadPdf)
  await page.getByRole('button', { name: 'Unggah RPS' }).click()
  await expect(page.getByText('RPS berhasil diunggah', { exact: true })).toBeVisible()
  const replacementRps = await page.getByRole('link', { name: 'Buka RPS' }).getAttribute('href')
  expect(replacementRps).not.toBe(originalRps)
  expect((await request.get(originalRps)).ok()).toBe(false)

  for (const presence of ['Hadir', 'Izin']) {
    await page.getByLabel(/Pertemuan ke/).fill('1')
    await page.getByLabel(/Tanggal pertemuan/).fill(date)
    if (presence === 'Hadir') {
      await page.getByRole('button', { name: 'Simpan presensi' }).click()
      await expect(page.getByRole('alert')).toContainText('Pilih status kehadiran')
    }
    await page.getByLabel('Status ' + student, { exact: true }).selectOption(presence)
    await page.getByRole('button', { name: 'Simpan presensi' }).click()
    await expect(page.getByText('Presensi berhasil dicatat', { exact: true })).toBeVisible()
    const rows = (await (await member('GET', '/jadwal-kuliah/' + detail + '/presensi')).json()).data
    expect(rows).toHaveLength(1)
    expect(rows[0].status_hadir).toBe(presence)
  }
  await page.getByRole('button', { name: 'Ubah nilai' }).click()
  await page.getByLabel(/Nilai huruf/).selectOption('BC')
  await page.getByRole('button', { name: 'Simpan nilai' }).click()
  await expect(page.getByRole('cell', { name: 'BC', exact: true })).toBeVisible()
  const adminGrades = (await (await admin('GET', '/admin/nilai?id_kelas=' + id)).json()).data
  expect(adminGrades[0]).toMatchObject({ nilai_huruf: 'BC', bobot: 2.5, angka_kualitas: 2.5 })
  const transcript = (await (await member('GET', '/transkrip')).json()).data
  expect(transcript).toContainEqual(expect.objectContaining({ matakuliah: label + ' MK', nilai: 'BC' }))
  const schedule = (await (await member('GET', '/jadwal-kuliah')).json()).data
  const published = schedule.find((row) => row.id_detail === detail).rps_url
  expect(published).toBe(replacementRps)
  expect((await (await request.get(published)).body()).subarray(0, 4).toString()).toBe('%PDF')

  for (const username of ['dosen1', 'admin']) {
    if (username === 'admin') await browserLogin(page, username)
    await page.getByRole('navigation').getByRole('link', { name: 'Ganti Password' }).click()
    const old = process.env.SIAKAD_SEED_PASSWORD
    const updated = 'Batch2TestSecret!2026'
    const change = async (from, to) => {
      await page.getByLabel(/^Password lama/).fill(from)
      await page.getByLabel(/^Password baru/).fill(to)
      await page.getByLabel(/^Konfirmasi password baru/).fill(to)
      await page.getByRole('button', { name: 'Simpan password' }).click()
      await expect(page.getByText('Password berhasil diganti', { exact: true })).toBeVisible()
    }
    await change(old, updated)
    expect((await request.post(apiUrl + '/auth/login', { data: { username, password: updated } })).status()).toBe(200)
    await change(updated, old)
  }
})

