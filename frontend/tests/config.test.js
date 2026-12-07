import test from 'node:test'
import assert from 'node:assert/strict'
import { parseConfig } from '../src/app/config.js'
import { formatToday } from '../src/utils/format.js'

test('mock=false is false, URL is normalized, and secrets are not configuration', () => {
  assert.deepEqual(
    parseConfig({ VITE_USE_MOCK: 'false', VITE_API_BASE_URL: 'https://example.test/api/v1/' }),
    { useMock: false, apiBaseUrl: 'https://example.test/api/v1' },
  )
})
test('missing environment uses specified local defaults', () => {
  assert.deepEqual(parseConfig({}), { useMock: false, apiBaseUrl: 'http://localhost:8000/api/v1' })
})
test('invalid values fail explicitly', () => {
  assert.throws(() => parseConfig({ VITE_USE_MOCK: 'yes' }), /true atau false/)
  assert.throws(() => parseConfig({ VITE_API_BASE_URL: 'file:///tmp/data' }), /HTTP/)
})
test('date uses Indonesian locale and academic timezone, including UTC day boundary', () => {
  assert.match(formatToday(new Date('2026-12-04T18:00:00Z')), /Sabtu, 5 Desember 2026/)
})
