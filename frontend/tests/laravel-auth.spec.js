import { test, expect } from '@playwright/test'

const api = process.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
const password = process.env.SIAKAD_SEED_PASSWORD

for (const [username, role, home] of [
  ['admin', 'admin', '/admin'],
  ['672024001', 'mahasiswa', '/'],
  ['dosen1', 'dosen', '/dosen'],
]) {
  test(`Laravel login, profile, redirect, logout and revocation for ${role}`, async ({
    page,
    request,
  }) => {
    expect(Boolean(password), 'Set SIAKAD_SEED_PASSWORD for the isolated seeded backend').toBe(true)
    await page.goto(home)
    await expect(page).toHaveURL(/\/login$/)
    await page.getByLabel('Username').fill(username)
    await page.getByLabel('Password').fill(password)
    const loginResponse = page.waitForResponse(api + '/auth/login')
    const meResponse = page.waitForResponse(api + '/auth/me')
    await page.getByRole('button', { name: 'Masuk' }).click()
    const login = await loginResponse
    expect(login.status()).toBe(200)
    const { token } = await login.json()
    expect(/^\d+\|.+$/.test(token)).toBe(true)
    const me = await meResponse
    expect(me.status()).toBe(200)
    const { user } = await me.json()
    expect(user.role).toBe(role)
    expect(user.semester_aktif.tahun_ajaran).toBeTruthy()
    if (role === 'mahasiswa') expect(user.profil.nim).toBe(username)
    if (role === 'dosen') expect(user.profil.nid).toBeTruthy()
    await expect(page).toHaveURL(new URL(home, page.url()).href)
    await expect(page.getByRole('navigation')).toBeVisible()
    const logout = page.waitForResponse(api + '/auth/logout')
    await page.getByRole('button', { name: 'Logout' }).click()
    expect((await logout).status()).toBe(200)
    await expect(page).toHaveURL(/\/login$/)
    const revoked = await request.get(api + '/auth/me', {
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
    })
    expect(revoked.status()).toBe(401)
  })
}

test('Laravel 422 is displayed in the login form', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Username').fill('admin')
  await page.getByLabel('Password').fill('salah-untuk-uji')
  const response = page.waitForResponse(api + '/auth/login')
  await page.getByRole('button', { name: 'Masuk' }).click()
  expect((await response).status()).toBe(422)
  await expect(page.getByText('Username atau password tidak sesuai.')).toBeVisible()
})
