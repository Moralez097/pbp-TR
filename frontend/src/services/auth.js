import { config } from '../app/config.js'
import { adaptLogin, adaptUser } from './authAdapter.js'
import { ApiError, createHttpClient } from './http.js'

const mockPrefix = 'siakad-demo-'
// Mengenali pola username yang disediakan khusus untuk simulasi login.
const isDemoUser = (username) => /^demo\.(admin|mahasiswa|dosen)$/i.test(username)

// Select transport once. An HTTP failure never changes the selected transport.
const request = createHttpClient({
  baseUrl: config.apiBaseUrl,
  // Vite can exclude the demo fixture entirely from builds with mock disabled.
  transport:
    import.meta.env.VITE_USE_MOCK === 'true'
      ? async (...args) => (await import('../mocks/authMock.js')).mockAuthFetch(...args)
      : fetch,
})

// Menolak token yang tidak cocok dengan mode API yang sedang aktif.
function requireModeToken(token) {
  if (typeof token !== 'string' || !token || token.startsWith(mockPrefix) !== config.useMock) {
    throw new ApiError(401, 'Sesi tidak sesuai dengan mode API. Silakan masuk kembali.')
  }
}

export const authService = {
  // Mengirim username dan password ke endpoint login lalu memeriksa token yang diterima.
  async login({ username, password }) {
    if (!config.useMock && isDemoUser(username)) {
      throw new ApiError(422, 'Akun demo hanya tersedia pada mode mock.')
    }
    const session = adaptLogin(
      await request('/auth/login', {
        method: 'POST',
        body: { username, password },
      }),
    )
    requireModeToken(session.token)
    return session
  },

  // Mengambil profil pemilik token dari endpoint /auth/me.
  async me(token) {
    requireModeToken(token)
    return adaptUser(await request('/auth/me', { token }))
  },

  // Mengirim permintaan pencabutan token sesi ke endpoint logout.
  async logout(token) {
    requireModeToken(token)
    await request('/auth/logout', { method: 'POST', token, expectJson: false })
  },
}
