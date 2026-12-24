import { defineConfig } from '@playwright/test'
import base from './playwright.config'

const url = 'http://127.0.0.1:3401'
export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: /(?:payment-flow|parents-journey|journey-learner)\.spec\.js/,
  use: {
    ...base.use, baseURL: url, serviceWorkers: 'block', video: 'off',
    ...(process.env.LEO_CHROMIUM_PATH
      ? { launchOptions: { executablePath: process.env.LEO_CHROMIUM_PATH } }
      : {}),
  },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3401',
    url,
    timeout: 90_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: 'https://leo-fixtures.example.test',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'local-fixture-only',
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_local_fixture_only',
      SUPABASE_SERVICE_ROLE_KEY: '',
      STRIPE_SECRET_KEY: '',
      STRIPE_WEBHOOK_SECRET: '',
    },
  },
})
