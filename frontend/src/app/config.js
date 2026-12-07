// Vite environment values are public strings, never secrets.
export function parseConfig(env) {
  const mockValue = env.VITE_USE_MOCK ?? 'false'
  if (!['true', 'false'].includes(mockValue)) {
    throw new Error('VITE_USE_MOCK harus bernilai true atau false.')
  }
  const apiBaseUrl = (env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1').replace(/\/+$/, '')
  if (!/^https?:\/\//.test(apiBaseUrl)) {
    throw new Error('VITE_API_BASE_URL harus berupa URL HTTP atau HTTPS.')
  }
  return Object.freeze({ apiBaseUrl, useMock: mockValue === 'true' })
}

export const config = parseConfig(import.meta.env ?? {})
