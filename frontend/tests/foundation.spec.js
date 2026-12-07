import { test, expect } from '@playwright/test'
import { portals } from '../src/app/navigation.js'

const shots = process.env.SIAKAD_SCREENSHOTS_DIR

async function signIn(page, role = 'admin') {
  await page.goto('/login')
  await page.getByLabel('Username').fill('demo.' + role)
  await page.getByLabel('Password').fill('SiakadDemo2!')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(portals[role].title)
}

// Simulate a same-document URL change without refreshing the memory-only session.
async function visitInSession(page, path) {
  await page.evaluate((url) => {
    history.pushState({}, '', url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}

for (const [role, portal] of Object.entries(portals)) {
  test(`mock login and protected portal: ${role}`, async ({ page }) => {
    const errors = []
    const apiCalls = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() !== 'error') return
      // Chromium probes the default favicon path even without an icon link.
      if (message.location().url.endsWith('/favicon.ico') && message.text().includes('404')) return
      errors.push(message.text())
    })
    page.on('request', (request) => {
      if (request.url().includes('/api/')) apiCalls.push(request.url())
    })
    await page.goto('/admin/fakultas')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.locator('link[rel~="icon"]')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'SIAKAD', exact: true })).toBeVisible()
    await signIn(page, role)
    await expect(page.getByRole('link', { name: 'SIAKAD, beranda' })).toBeVisible()
    await expect(page.locator('.brand-mark')).toHaveCount(0)
    await expect(page).toHaveURL(new URL(portal.home, page.url()).href)
    await expect(page.getByRole('navigation', { name: 'Navigasi ' + portal.label })).toBeVisible()
    await expect(page.getByLabel('Pratinjau portal')).toHaveCount(0)
    for (const module of portal.modules) {
      await visitInSession(page, module.path)
      await expect(
        page.getByRole('heading', { level: 1, name: module.title, exact: true }),
      ).toBeVisible()
      await expect(page.getByText('Modul belum tersedia', { exact: true })).toBeVisible()
    }
    const detail = {
      mahasiswa: ['/registrasi/TC373', 'Kelas Tersedia'],
      dosen: ['/dosen/kelas/123', 'Detail Kelas Ampuan'],
    }[role]
    if (detail) {
      await visitInSession(page, detail[0])
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(detail[1])
    }
    await visitInSession(page, role === 'admin' ? '/dosen/kelas/123' : '/admin/fakultas')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Akses ditolak')
    await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(portal.title)
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(/\/login$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/login$/)
    expect(apiCalls).toEqual([])
    expect(errors).toEqual([])
  })
}

test('login validates input, displays request state and error, then refresh clears session', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page.getByLabel('Username')).toBeFocused()
  await expect(page.getByText('Isi password.', { exact: true })).toBeVisible()
  await page.getByLabel('Username').fill('demo.admin')
  await page.getByLabel('Password').fill('salah')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page.getByRole('button', { name: 'Memproses…' })).toBeDisabled()
  await expect(page.getByText('Username atau password tidak sesuai.')).toBeVisible()
  await signIn(page)
  await page.reload()
  await expect(page).toHaveURL(/\/login$/)
  expect(
    await page.evaluate(() => ({ local: localStorage.length, tab: sessionStorage.length })),
  ).toEqual({ local: 0, tab: 0 })
})

test('navigation retains history, active state and 404', async ({ page }) => {
  await signIn(page)
  await page.getByRole('navigation').getByRole('link', { name: 'Fakultas' }).click()
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'Fakultas' }),
  ).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(page).toHaveTitle('Administrasi akademik · SIAKAD')
  await visitInSession(page, '/tidak-ada')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini tidak tersedia')
})

for (const role of Object.keys(portals)) {
  test('removed showcase is unavailable to ' + role, async ({ page }) => {
    await signIn(page, role)
    await expect(page.locator('a[href="/panduan-antarmuka"]')).toHaveCount(0)

    await page.getByRole('link', { name: 'Ganti Password' }).first().click()
    await expect(page.getByRole('heading', { name: 'Ganti Password' })).toBeVisible()
    await expect(page.locator('a[href="/panduan-antarmuka"]')).toHaveCount(0)

    await visitInSession(page, '/panduan-antarmuka')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini tidak tersedia')
  })
}

for (const width of [360, 390, 768, 1440]) {
  test(`viewport ${width}: no body overflow, mobile drawer, actual screenshot`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 })
    await signIn(page)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    if (shots && [390, 1440].includes(width))
      await page.screenshot({ path: `${shots}/admin-${width}-viewport.png` })
    if (shots && [390, 1440].includes(width))
      await page.screenshot({ path: `${shots}/admin-${width}.png`, fullPage: true })
    if (width < 1024) {
      await page.getByRole('button', { name: 'Buka navigasi' }).click()
      const dialog = page.getByRole('dialog', { name: 'Menu navigasi' })
      await expect(dialog).toBeVisible()
      if (shots && width === 390) await page.screenshot({ path: `${shots}/navigasi-390.png` })
      await page.keyboard.press('Escape')
      await expect(dialog).not.toBeVisible()
      await expect(page.getByRole('button', { name: 'Buka navigasi' })).toBeFocused()
      await page.getByRole('button', { name: 'Buka navigasi' }).click()
      await dialog.getByRole('link', { name: 'Mahasiswa', exact: false }).click()
      await expect(dialog).not.toBeVisible()
      await expect(
        page.getByRole('heading', { level: 1, name: 'Mahasiswa', exact: true }),
      ).toBeVisible()
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
    }
  })
}

test('keyboard skip link and mobile drawer closes when resizing to desktop', async ({ page }) => {
  await signIn(page)
  await page.keyboard.press('Control+Home')
  await page.evaluate(() => document.activeElement.blur())
  await page.keyboard.press('Tab')
  // Explicitly focus the skip link: initial route focus is on the page heading.
  await page.getByRole('link', { name: 'Lewati ke konten' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Buka navigasi' }).click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.getByRole('dialog', { name: 'Menu navigasi' })).not.toBeVisible()
})

test('capture login and all authenticated role home pages at review widths', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    await page.goto('/login')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Masuk ke ruang akademik')
    if (shots) await page.screenshot({ path: `${shots}/login-${width}.png` })
    for (const role of Object.keys(portals)) {
      await signIn(page, role)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
      if (shots) await page.screenshot({ path: `${shots}/${role}-${width}.png`, fullPage: true })
      await page.getByRole('button', { name: 'Logout' }).click()
      await expect(page).toHaveURL(/\/login$/)
    }
  }
})
