import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { apiLogin, apiUrl, browserLogin, futureDeadline } from './academic-fixture.js'

const screenshots = process.env.SIAKAD_SCREENSHOTS
const fixturePdf = { name: 'rps-uji.pdf', mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n') }

async function go(page, name) {
  await page.getByRole('navigation').getByRole('link', { name, exact: true }).click()
}

async function save(page, expected) {
  const response = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().startsWith(apiUrl + '/admin/'))
  await page.getByRole('button', { name: 'Simpan', exact: true }).click()
  const result = await response
  expect(result.status()).toBe(expected)
  return (await result.json()).data
}

async function shot(page, name) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width)
  if (screenshots) {
    await mkdir(screenshots, { recursive: true })
    await page.screenshot({ path: join(screenshots, name + '.png'), animations: 'disabled' })
  }
}

test('Complete academic workflow in React across Admin, Dosen, and Mahasiswa', async ({ page, request }) => {
  test.setTimeout(110_000)
  const admin = await apiLogin(request, 'admin')
  const semesters = await (await admin('GET', '/admin/semester')).json()
  const originalTerm = semesters.data.find((item) => item.is_aktif).id_semester
  const nim = '677700991'
  const nid = '677001'
  const course = 'QAFINAL01'
  const label = 'Kelas Alur SIAKAD'
  await browserLogin(page, 'admin')
  await go(page, 'Fakultas')
  await page.getByRole('button', { name: 'Tambah Fakultas' }).click()
  await page.getByLabel(/Nama Fakultas/).fill('Fakultas Uji Final')
  const faculty = await save(page, 201)
  await go(page, 'Program Studi')
  await page.getByRole('button', { name: 'Tambah Program Studi' }).click()
  await page.getByLabel(/Nama Program Studi/).fill('Prodi Uji Final')
  await page.getByLabel(/Jenjang/).fill('S1')
  await page.getByLabel(/^Fakultas/).selectOption(String(faculty.id_fakultas))
  const program = await save(page, 201)
  await expect(page.getByRole('row').filter({ hasText: 'Prodi Uji Final' })).toContainText('Fakultas Uji Final')
  await go(page, 'Mahasiswa')
  await page.getByRole('button', { name: 'Tambah Mahasiswa' }).click()
  await page.getByLabel(/^NIM/).fill(nim)
  await page.getByLabel(/^Nama/).fill('Mahasiswa Uji Final')
  await page.getByLabel(/^Email/).fill('student-final@example.test')
  await page.getByLabel(/^Program Studi/).selectOption(String(program.id_prodi))
  await page.getByLabel(/^Angkatan/).fill('2026')
  await page.getByLabel(/^Batas SKS/).fill('12')
  await page.getByLabel('Password awal').fill(process.env.SIAKAD_SEED_PASSWORD)
  await save(page, 201)

  await go(page, 'Dosen')
  await page.getByRole('button', { name: 'Tambah Dosen' }).click()
  await page.getByLabel(/^NID/).fill(nid)
  await page.getByLabel(/^Nama/).fill('Dosen Uji Final')
  await page.getByLabel(/^Email/).fill('teacher-final@example.test')
  await page.getByLabel(/^Program Studi/).selectOption(String(program.id_prodi))
  await page.getByLabel('Password awal').fill(process.env.SIAKAD_SEED_PASSWORD)
  await save(page, 201)

  await go(page, 'Mata Kuliah')
  await page.getByRole('button', { name: 'Tambah Mata Kuliah' }).click()
  await page.getByLabel(/^Kode MK/).fill(course)
  await page.getByLabel(/^Nama Mata Kuliah/).fill('Mata Kuliah Uji Final')
  await page.getByLabel(/^Program Studi/).selectOption(String(program.id_prodi))
  await page.getByLabel(/^SKS Akademik/).fill('3')
  await page.getByLabel(/^SKS Beban/).fill('3')
  await save(page, 201)

  await go(page, 'Periode Kuliah')
  await page.getByRole('button', { name: 'Tambah Periode Kuliah' }).click()
  await page.getByLabel(/^Tahun Ajaran/).fill('2096/2097')
  await page.getByLabel('Periode (wajib)', { exact: true }).selectOption('1')
  const term = await save(page, 201)
  try {
    await page.getByRole('row').filter({ hasText: '2096/2097' }).getByRole('button', { name: /^Aktifkan/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Aktifkan' }).click()
    await expect(page.getByRole('row').filter({ hasText: '2096/2097' })).toContainText('Aktif')
    await expect(page.getByRole('row').filter({ hasText: '2096/2097' }).getByRole('button', { name: /^Aktifkan/ })).toHaveCount(0)
    await go(page, 'Jadwal Kuliah')
    await page.getByRole('button', { name: 'Tambah Jadwal Kuliah' }).click()
    await page.getByLabel(/^Nama Kelas/).fill(label)
    await page.getByLabel(/^Mata Kuliah/).selectOption(course)
    await page.getByLabel(/^Dosen/).selectOption(nid)
    await page.getByLabel(/^Periode Kuliah/).selectOption(String(term.id_semester))
    await page.getByLabel(/^Hari/).selectOption('Senin')
    await page.getByLabel(/^Jam/).fill('09:00-10:00')
    await page.getByLabel(/^Ruang/).fill('RUANG-UJI')
    await page.getByLabel(/^Kapasitas/).fill('15')
    const kelas = await save(page, 201)
    await expect(page.getByRole('row').filter({ hasText: label })).toBeVisible()
    await shot(page, '01-admin-kelas-desktop')

    await go(page, 'Kartu Studi (KST)')
    await page.getByLabel('Mahasiswa', { exact: true }).selectOption(nim)
    await page.getByLabel(/^Kelas tersedia/).selectOption(String(kelas.id_kelas))
    await page.getByRole('button', { name: 'Tambah ke KST' }).click()
    await expect(page.getByRole('row').filter({ hasText: label })).toBeVisible()
    await shot(page, '02-admin-kst-desktop')
    await page.getByLabel(/^Kelas tersedia/).selectOption(String(kelas.id_kelas))
    await page.getByRole('button', { name: 'Tambah ke KST' }).click()
    await expect(page.getByRole('alert')).toContainText('sudah ada di Kartu Studi')
    await go(page, 'Tugas Perkuliahan')
    await page.getByLabel('Filter kelas').selectOption(String(kelas.id_kelas))
    await page.getByRole('button', { name: 'Tambah tugas' }).click()
    await page.getByLabel(/^Judul/).fill('Tugas Alur Final')
    await page.getByLabel(/^Deskripsi/).fill('Ringkas materi perkuliahan.')
    await page.getByLabel(/^Batas pengumpulan/).fill(futureDeadline())
    await save(page, 201)

    await browserLogin(page, nim)
    await go(page, 'Tugas Perkuliahan')
    await page.getByRole('row').filter({ hasText: 'Tugas Alur Final' }).getByRole('button', { name: 'Isi jawaban' }).click()
    await page.getByLabel(/^Jawaban/).fill('Ringkasan uji lintas portal')
    await page.getByRole('button', { name: 'Kumpulkan tugas' }).click()
    await expect(page.getByRole('row').filter({ hasText: 'Tugas Alur Final' })).toContainText('Sudah Dikumpulkan')
    await browserLogin(page, 'admin')
    await go(page, 'Tugas Perkuliahan')
    await page.getByRole('row').filter({ hasText: 'Tugas Alur Final' }).getByRole('button', { name: 'Peserta' }).click()
    await expect(page.getByText('Ringkasan uji lintas portal', { exact: true })).toBeVisible()
    await shot(page, '03-admin-tugas-desktop')

    await browserLogin(page, nid)
    await go(page, 'Kelas Ampuan')
    await page.getByRole('row').filter({ hasText: label }).getByRole('link', { name: 'Lihat detail' }).click()
    await page.getByLabel(/^File RPS/).setInputFiles(fixturePdf)
    await page.getByRole('button', { name: 'Unggah RPS' }).click()
    await expect(page.getByRole('link', { name: 'Buka RPS' })).toBeVisible()
    await page.getByLabel(/^Pertemuan ke/).fill('1')
    await page.getByLabel(/^Tanggal pertemuan/).fill('2026-12-01')
    await page.getByLabel('Status ' + nim, { exact: true }).selectOption('Hadir')
    await page.getByRole('button', { name: 'Simpan presensi' }).click()
    await expect(page.getByText('Presensi berhasil dicatat', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Ubah nilai' }).click()
    await page.getByLabel(/^Nilai huruf/).selectOption('A')
    await page.getByRole('button', { name: 'Simpan nilai' }).click()
    await expect(page.getByRole('cell', { name: 'A', exact: true })).toBeVisible()
    await shot(page, '04-dosen-nilai-desktop')
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.getByRole('heading', { name: 'Detail Kelas Ampuan' })).toBeVisible()
    await shot(page, '05-dosen-rps-mobile')
    await page.setViewportSize({ width: 1440, height: 1000 })

    await browserLogin(page, nim)
    await go(page, 'Jadwal Kuliah')
    const row = page.getByRole('row').filter({ hasText: label })
    const href = await row.getByRole('link', { name: 'Buka RPS' }).getAttribute('href')
    expect((await request.get(href)).status()).toBe(200)
    await row.getByRole('button', { name: 'Lihat presensi' }).click()
    await expect(page.getByRole('cell', { name: 'Hadir', exact: true })).toBeVisible()
    await shot(page, '06-mahasiswa-presensi-desktop')
    await go(page, 'Hasil Studi')
    await expect(page.getByRole('cell', { name: 'A', exact: true })).toBeVisible()
    await go(page, 'Transkrip Nilai')
    await expect(page.getByRole('row').filter({ hasText: 'Mata Kuliah Uji Final' })).toContainText('A')
    await go(page, 'Kartu Studi')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Unduh PDF KST' }).click()
    const file = await download
    expect((await readFile(await file.path())).subarray(0, 4).toString()).toBe('%PDF')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Buka navigasi' }).click()
    await expect(page.getByRole('dialog', { name: 'Menu navigasi' })).toBeVisible()
    await shot(page, '07-mahasiswa-navigasi-mobile')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Menu navigasi' })).not.toBeVisible()
    await shot(page, '08-mahasiswa-kst-mobile')
  } finally {
    expect((await admin('PUT', '/admin/semester/' + originalTerm + '/aktifkan')).status()).toBe(200)
  }
})

