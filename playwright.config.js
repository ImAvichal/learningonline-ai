// playwright.config.js
// E2E test runner configuration for LeO AI

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  reporter: process.env.CI ? 'github' : 'list',

  use: {
    // Base URL — test against deployed Vercel preview OR local dev
    baseURL: process.env.TEST_BASE_URL || 'http://localhost:3000',
    trace: process.env.PW_SANDBOX === '1' ? 'off' : 'on-first-retry',
    screenshot: process.env.PW_SANDBOX === '1' ? 'off' : 'only-on-failure',
    video: process.env.PW_SANDBOX === '1' ? 'off' : 'retain-on-failure',
  },

  // Test on mobile + desktop. Catches mobile layout regressions.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  // Spin up local dev server for tests when running locally
  webServer: process.env.TEST_BASE_URL ? undefined : {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    timeout: 60_000,
    reuseExistingServer: !process.env.CI && process.env.PW_SANDBOX !== '1',
  },
})
