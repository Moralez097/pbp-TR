import { config } from '../app/config.js'

// Memeriksa alamat berkas publik sebelum dipakai sebagai tautan pada halaman akademik.
export function publicFileUrl(value) {
  if (!value) return null
  try {
    const base = new URL(config.apiBaseUrl)
    const url = new URL(value, base)
    return url.origin === base.origin && !url.username && !url.password &&
      ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

