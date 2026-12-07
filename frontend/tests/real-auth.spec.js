import { test, expect } from '@playwright/test'

const api = 'http://localhost:8000/api/v1/auth'
const user = { id_user: 12, username: 'akun-uji', role: 'dosen', semester_aktif: null }
const submit = async (page, username = 'akun-uji') => {
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill('password-uji')
  await page.getByRole('button', { name: 'Masuk' }).click()
}

test('real transport sends JSON credentials and Bearer for me/logout', async ({ page }) => {
  const paths = []
  await page.route(api + '/**', async (route) => {
    const request = route.request()
    const operation = request.url().split('/').at(-1)
    paths.push(operation)
    if (operation === 'login') {
      expect(request.method()).toBe('POST')
      expect(request.postDataJSON()).toEqual({ username: 'akun-uji', password: 'password-uji' })
      expect(request.headers().authorization).toBeUndefined()
      return route.fulfill({ json: { token: '12|test-token', user } })
    }
    expect(request.headers().authorization).toBe('Bearer 12|test-token')
    if (operation === 'me') {
      expect(request.method()).toBe('GET')
      return route.fulfill({ json: { user } })
    }
    expect(request.method()).toBe('POST')
    return route.fulfill({ status: 204 })
  })
  await submit(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal dosen')
  await expect(page.getByText('Mode demonstrasi')).toHaveCount(0)
  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page).toHaveURL(/\/login$/)
  expect(paths).toEqual(['login', 'me', 'logout'])
})

for (const [status, message] of [
  [401, 'Sesi tidak valid'],
  [403, 'Anda tidak memiliki izin'],
  [404, 'Layanan yang diminta belum tersedia'],
  [422, 'Periksa isian Anda'],
  [500, 'Layanan sedang mengalami gangguan'],
]) {
  test(`real transport maps HTTP ${status}`, async ({ page }) => {
    await page.route(api + '/login', (route) =>
      route.fulfill({
        status,
        json:
          status === 422 ? { errors: { username: ['Username atau password tidak sesuai.'] } } : {},
      }),
    )
    await submit(page)
    await expect(page.getByRole('alert')).toContainText(message)
    await expect(page).toHaveURL(/\/login$/)
    if (status === 422)
      await expect(page.getByLabel('Username')).toHaveAttribute('aria-invalid', 'true')
  })
}

test('real mode rejects demo identity, handles unreachable API and rejects demo token', async ({
  page,
}) => {
  let calls = 0
  await page.route(api + '/**', async (route) => {
    calls++
    await route.abort()
  })
  await submit(page, 'demo.admin')
  await expect(page.getByRole('alert')).toContainText('Akun demo hanya tersedia')
  expect(calls).toBe(0)
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('Tidak dapat terhubung')
  expect(calls).toBe(1)
  await page.route(api + '/login', (route) =>
    route.fulfill({ json: { token: 'siakad-demo-injected', user } }),
  )
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('Sesi tidak sesuai')
  await expect(page).toHaveURL(/\/login$/)
})

test('me 401 blocks session; failed logout clears local session with notice', async ({ page }) => {
  let invalid = true
  await page.route(api + '/**', (route) => {
    const url = route.request().url()
    if (url.endsWith('/login')) return route.fulfill({ json: { token: '12|test-token', user } })
    if (url.endsWith('/me'))
      return invalid ? route.fulfill({ status: 401 }) : route.fulfill({ json: { user } })
    return route.fulfill({ status: 500 })
  })
  await submit(page)
  await expect(page.getByRole('alert')).toContainText('Sesi tidak valid')
  invalid = false
  await submit(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal dosen')
  await page.getByRole('button', { name: 'Logout' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('status')).toContainText('belum terkonfirmasi')
})
