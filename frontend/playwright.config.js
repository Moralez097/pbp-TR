import { defineConfig } from '@playwright/test'

const actual = process.env.SIAKAD_TEST_REAL === 'actual'
const real = actual || process.env.SIAKAD_TEST_REAL === 'true'
const suite = actual ? 'laravel' : real ? 'real' : 'mock'
const port = actual ? 4175 : real ? 4174 : 4173
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  testMatch: actual
    ? ['**/laravel-auth.spec.js', '**/laravel-class.spec.js', '**/laravel-admin-academic.spec.js', '**/laravel-student.spec.js', '**/laravel-lecturer.spec.js', '**/laravel-final.spec.js', '**/laravel-rules.spec.js']
    : real
      ? '**/real-auth.spec.js'
      : '**/foundation.spec.js',
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  outputDir: `test-results/${suite}-artifacts`,
  reporter: [['list'], ['json', { outputFile: `test-results/${suite}.json` }]],
  use: {
    baseURL,
    viewport: { width: 1440, height: 1000 },
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
    trace: actual ? 'off' : 'retain-on-failure',
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock${actual ? ' --outDir dist-laravel-test' : real ? ' --outDir dist-real-test' : ''}`,
    url: baseURL,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
