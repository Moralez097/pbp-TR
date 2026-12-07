import { useCallback, useRef, useState } from 'react'
import { AuthContext } from './useAuth.js'
import { authService } from '../services/auth.js'

import { requestSession } from '../services/sessionApi.js'
import { ApiError } from '../services/http.js'

// Menyediakan profil, status sesi dan fungsi API kepada halaman React; token disimpan di memori.
export default function AuthProvider({ children }) {
  const token = useRef(null)
  const pending = useRef(false)
  // Share pending reads only. Do not retain completed academic data.
  const reads = useRef(new Map())
  const [user, setUser] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  // Meminta token Laravel dengan credentials, lalu mengambil profil sebelum membuka sesi.
  async function login(credentials) {
    if (pending.current || token.current) return
    pending.current = true
    setBusy(true)
    setNotice('')
    try {
      const session = await authService.login(credentials)
      let profile
      try {
        profile = await authService.me(session.token)
      } catch (error) {
        if (error.status !== 401) void authService.logout(session.token).catch(() => {})
        throw error
      }
      token.current = session.token
      setUser(profile)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  // Mengirim permintaan dengan token sesi dan menutup sesi jika API mengembalikan 401.
  const apiRequest = useCallback(async (path, options) => {
    const current = token.current
    if (!current) throw new ApiError(401, 'Sesi tidak valid. Silakan masuk kembali.')
    try {
      // Mengosongkan daftar baca aktif sebelum dan sesudah operasi dengan opsi agar data lama tidak dipakai ulang.
      if (options !== undefined) {
        reads.current.clear()
        try {
          return await requestSession(path, options, current)
        } finally {
          if (token.current === current) reads.current.clear()
        }
      }

      const activeReads = reads.current
      // Memakai permintaan baca yang masih berjalan untuk path yang sama; hasilnya tidak disimpan sebagai cache.
      const existing = activeReads.get(path)
      if (existing) return await existing
      const response = requestSession(path, undefined, current)
      activeReads.set(path, response)
      try {
        return await response
      } finally {
        if (activeReads.get(path) === response) activeReads.delete(path)
      }
    } catch (error) {
      if (error.status === 401 && token.current === current) {
        token.current = null
        reads.current.clear()
        setUser(null)
        setNotice('Sesi telah berakhir. Silakan masuk kembali.')
      }
      throw error
    }
  }, [])

  // Menambahkan awalan /admin/ pada path sebelum memakai pengirim request sesi.
  const adminRequest = useCallback((path, options) => apiRequest('/admin/' + path, options), [apiRequest])

  // Meminta pencabutan token ke Laravel dan selalu menghapus sesi dari memori browser.
  async function logout() {
    if (pending.current || !token.current) return
    pending.current = true
    setBusy(true)
    try {
      await authService.logout(token.current)
    } catch (error) {
      if (error.status !== 401) {
        setNotice(
          'Sesi di perangkat ini telah ditutup. Pencabutan token pada server belum terkonfirmasi.',
        )
      }
    } finally {
      reads.current.clear()
      token.current = null
      setUser(null)
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, busy, notice, login, logout, adminRequest, apiRequest }}>
      {children}
    </AuthContext.Provider>
  )
}
