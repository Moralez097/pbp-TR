import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { apiLogin, apiUrl, browserLogin, futureDeadline, makeClass, student } from './academic-fixture.js'

const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n')

async function open(page, label) {
  await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click()
}

async function expectPdf(page, label) {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name: label }).click()
  const file = await event
  expect(file.suggestedFilename()).toMatch(/\.pdf$/)
  expect((await readFile(await file.path())).subarray(0, 4).toString()).toBe('%PDF')
}

test('Student registers, views studies, opens RPS and downloads official PDFs', async ({ page, request }) => {
  const admin = await apiLogin(request, 'admin')
  const member = await apiLogin(request, student)
  const teacher = await apiLogin(request, 'dosen1')
  const label = 'Kelas Uji Portal'
  const kelas = await makeClass(admin, label, '22:00-23:00')
  const teacherLogin = await request.post(apiUrl + '/auth/login', {
    data: { username: 'dosen1', password: process.env.SIAKAD_SEED_PASSWORD },
  })
  expect(teacherLogin.status()).toBe(200)
  const teacherToken = (await teacherLogin.json()).token
  const rps = await request.post(apiUrl + '/dosen/kelas/' + kelas.id + '/rps', {
    multipart: { rps: { name: 'rps-uji.pdf', mimeType: 'application/pdf', buffer: pdf } },
    headers: { Authorization: 'Bearer ' + teacherToken, Accept: 'application/json' },
  })
  expect(rps.status()).toBe(200)
  await browserLogin(page, student)
  await expect(page.getByText(/Mahasiswa Contoh/).first()).toBeVisible()
  await open(page, 'Registrasi Mata Kuliah')
  await page.getByRole('row').filter({ hasText: label + ' MK' }).getByRole('link', { name: 'Lihat kelas' }).click()
  const classRow = page.getByRole('row').filter({ hasText: label })
  await classRow.getByRole('button', { name: 'Ambil kelas' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Ambil kelas' }).click()
  await expect(page.getByText('Kelas berhasil ditambahkan ke Kartu Studi', { exact: true })).toBeVisible()
  expect((await member('POST', '/registrasi/kelas', { id_kelas: kelas.id })).status()).toBe(422)

  await open(page, 'Kartu Studi')
  await expect(classRow).toBeVisible()
  await classRow.getByRole('button', { name: 'Hapus kelas' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus', exact: true }).click()
  await expect(page.getByText('Kelas berhasil dihapus dari Kartu Studi', { exact: true })).toBeVisible()
  expect((await member('POST', '/registrasi/kelas', { id_kelas: kelas.id })).status()).toBe(201)
  await open(page, 'Jadwal Kuliah')
  await open(page, 'Kartu Studi')
  await expect(classRow).toBeVisible()
  await expectPdf(page, 'Unduh PDF KST')

  const detail = (await (await admin('GET', '/admin/nilai?id_kelas=' + kelas.id)).json()).data[0]
  expect((await teacher('POST', '/dosen/kelas/' + kelas.id + '/presensi', {
    pertemuan_ke: 1, tanggal_pertemuan: '2026-12-01', presensi: [{ id_detail: detail.id_detail, status_hadir: 'Hadir' }],
  })).status()).toBe(200)
  expect((await admin('PUT', '/admin/nilai/' + detail.id_detail, { nilai_huruf: 'A' })).status()).toBe(200)

  await open(page, 'Jadwal Kuliah')
  const scheduled = page.getByRole('row').filter({ hasText: label })
  const href = await scheduled.getByRole('link', { name: 'Buka RPS' }).getAttribute('href')
  const shared = await request.get(href)
  expect(shared.status()).toBe(200)
  expect((await shared.body()).subarray(0, 4).toString()).toBe('%PDF')
  await scheduled.getByRole('button', { name: 'Lihat presensi' }).click()
  await expect(page.getByRole('cell', { name: 'Hadir', exact: true })).toBeVisible()

  await open(page, 'Hasil Studi')
  await expect(page.getByText(/IPS /)).toBeVisible()
  const period = await page.getByLabel('Periode hasil studi').locator('option').last().getAttribute('value')
  await page.getByLabel('Periode hasil studi').selectOption(period)
  await expect(page.getByRole('table', { name: 'Hasil Studi' })).toBeVisible()
  await open(page, 'Transkrip Nilai')
  await expect(page.getByRole('row').filter({ hasText: label + ' MK' })).toBeVisible()
  await expect(page.getByText(/IPK /)).toBeVisible()

  await open(page, 'Tagihan')
  await expect(page.getByRole('table', { name: 'Rincian Tagihan' })).toBeVisible()
  await expectPdf(page, 'Unduh PDF Tagihan')

  const roster = (await (await admin('GET', '/admin/mahasiswa?q=' + student)).json()).data
  const other = '672099999'
  expect((await admin('POST', '/admin/mahasiswa', {
    nim: other, nama: 'Mahasiswa Uji Isolasi', email: 'isolation@example.test',
    id_prodi: roster[0].id_prodi, angkatan: 2026, batas_sks_maks: 20,
    password: process.env.SIAKAD_SEED_PASSWORD,
  })).status()).toBe(201)
  const otherToken = await apiLogin(request, other)
  expect((await otherToken('GET', '/jadwal-kuliah/' + detail.id_detail + '/presensi')).status()).toBe(404)
  expect((await otherToken('DELETE', '/kartu-studi/detail/' + detail.id_detail)).status()).toBe(404)
  expect((await otherToken('GET', '/kartu-studi/download')).status()).toBe(404)
  expect((await otherToken('GET', '/tagihan/download')).status()).toBe(404)
  expect((await member('DELETE', '/kartu-studi/detail/' + detail.id_detail)).status()).toBe(422)
})

test('Student submits coursework and PKM evidence, and changes their password', async ({ page, request }) => {
  const admin = await apiLogin(request, 'admin')
  const label = 'Kelas Uji Tugas'
  const kelas = await makeClass(admin, label, '19:00-20:00')
  expect((await admin('POST', '/admin/kst', { nim: student, id_kelas: kelas.id })).status()).toBe(201)
  const task = await admin('POST', '/admin/tugas', { id_kelas: kelas.id, judul: 'Tugas Uji Mahasiswa',
    deskripsi: 'Instruksi', batas_pengumpulan: futureDeadline() })
  expect(task.status()).toBe(201)
  const taskId = (await task.json()).data.id_tugas
  await browserLogin(page, student)
  await open(page, 'Tugas Perkuliahan')
  const row = page.getByRole('row').filter({ hasText: 'Tugas Uji Mahasiswa' })
  await row.getByRole('button', { name: 'Isi jawaban' }).click()
  await page.getByLabel(/Jawaban/).fill('Jawaban dari portal')
  await page.getByRole('button', { name: 'Kumpulkan tugas' }).click()
  await expect(row).toContainText('Sudah Dikumpulkan')
  expect((await (await admin('GET', '/admin/tugas/' + taskId + '/peserta')).json()).data[0].jawaban)
    .toBe('Jawaban dari portal')
  await open(page, 'Keaktifan Mahasiswa')
  await expect(page.getByText(/Total poin /)).toBeVisible()
  await page.getByRole('link', { name: 'Ajukan kegiatan' }).click()
  await page.getByLabel(/Kategori PKM/).selectOption({ index: 1 })
  await page.getByLabel(/Nama kegiatan/).fill('Kegiatan Uji Portal')
  await page.getByLabel(/Tanggal kegiatan/).fill('2026-12-01')
  await page.getByLabel(/Poin diajukan/).fill('10')
  await page.getByLabel('Bukti', { exact: true }).setInputFiles({ name: 'bukti.pdf', mimeType: 'application/pdf', buffer: pdf })
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Kegiatan Uji Portal' })).toContainText('Terunggah')

  await open(page, 'Ganti Password')
  const old = process.env.SIAKAD_SEED_PASSWORD
  const next = 'PortalTesting!2026'
  await page.getByLabel(/^Password lama/).fill('invalid')
  await page.getByLabel(/^Password baru/).fill(next)
  await page.getByLabel(/^Konfirmasi password baru/).fill(next)
  await page.getByRole('button', { name: 'Simpan password' }).click()
  await expect(page.getByRole('alert')).toContainText('Password lama tidak sesuai')
  await page.getByLabel(/^Password lama/).fill(old)
  await page.getByRole('button', { name: 'Simpan password' }).click()
  await expect(page.getByText('Password berhasil diganti', { exact: true })).toBeVisible()
  const login = (password) => request.post(apiUrl + '/auth/login', { data: { username: student, password } })
  expect((await login(old)).status()).toBe(422)
  expect((await login(next)).status()).toBe(200)
})

