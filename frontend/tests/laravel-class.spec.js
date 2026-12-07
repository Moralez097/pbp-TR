import { expect, test } from '@playwright/test'

test('Admin creates, filters, updates and deletes a class in Laravel', async ({ page }) => {
  expect(process.env.SIAKAD_SEED_PASSWORD).toBeTruthy()
  await page.goto('/login')
  await page.getByLabel('Username').fill('admin')
  await page.getByLabel('Password').fill(process.env.SIAKAD_SEED_PASSWORD)
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await page.getByRole('link', { name: 'Jadwal Kuliah', exact: true }).click()
  await page.getByRole('button', { name: 'Tambah Jadwal Kuliah' }).click()
  const name = 'QA Browser ' + Date.now()
  await page.getByLabel(/Nama Kelas/).fill(name)
  await page.getByLabel(/Mata Kuliah/).selectOption({ index: 1 })
  await page.getByLabel(/Dosen/).selectOption({ index: 1 })
  await page.getByLabel(/Periode Kuliah/).selectOption({ index: 1 })
  await page.getByLabel(/Hari/).selectOption('Senin')
  await page.getByLabel(/Jam/).fill('08:00-09:00')
  await page.getByLabel(/Ruang/).fill('QA')
  await page.getByLabel(/Kapasitas/).fill('20')
  const created = page.waitForResponse((response) =>
    response.url().endsWith('/admin/kelas-kuliah') && response.request().method() === 'POST')
  await page.getByRole('button', { name: 'Simpan' }).click()
  expect((await created).status()).toBe(201)
  const row = page.getByRole('row').filter({ hasText: name })
  await expect(row).toContainText('QA')
  await row.getByRole('button', { name: /Ubah/ }).click()
  await page.getByLabel(/Ruang/).fill('RUANG-UJI')
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(row).toContainText('RUANG-UJI')
  await row.getByRole('button', { name: /Hapus/ }).click()
  const reload = page.waitForResponse((response) =>
    response.request().method() === 'GET' &&
    new URL(response.url()).pathname.endsWith('/admin/kelas-kuliah')
  )
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Kelas berhasil dihapus' })).toBeVisible()
  const list = await reload
  expect(list.ok()).toBe(true)
  expect((await list.json()).data.some((item) => item.nama_kelas === name)).toBe(false)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await expect(row).toHaveCount(0)
})

