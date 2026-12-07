import { config } from '../app/config.js'
import { ApiError, createHttpClient } from './http.js'

const request = createHttpClient({ baseUrl: config.apiBaseUrl })

// Meneruskan path, opsi, dan token ke klien API untuk permintaan yang membutuhkan sesi.
export function requestSession(path, options, token) {
  if (config.useMock) throw new ApiError(0, 'Fitur ini memerlukan mode Laravel.')
  if (!path.startsWith('/') || path.startsWith('//')) throw new ApiError(0, 'Path API tidak valid.')
  return request(path, { ...options, token })
}

