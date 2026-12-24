// No real Supabase, Stripe, analytics, or email connection is used by these browser tests.
export const fixtureEmail = 'learner@example.test'
export const fixturePassword = 'fixture-only-password'
const userId = '6b955731-e963-42ad-845f-47845f60fc4c'
export const fixtureToken = 'local-fixture-access-token'
export const fixtureSession = 'cs_test_browser_fixture'

export async function isolate(page, baseURL, tier = 'parents') {
  const app = new URL(baseURL)
  if (app.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(app.hostname)) {
    throw new Error('Isolated browser regressions must run against a local app')
  }
  // Model a returning browser that declined optional tracking.
  await page.addInitScript(({ origin }) => {
    if (location.origin === origin && !localStorage.getItem('leo_consent')) {
      localStorage.setItem('leo_consent', JSON.stringify({ analytics: false, ad: false }))
    }
  }, { origin: app.origin })
  const profile = { id: userId, email: fixtureEmail, full_name: 'Test Learner', selected_tier: tier, user_type: tier }
  const progress = new Set()
  let purchase = tier === 'journey' ? { tier, payment_status: 'completed' } : null
  const user = { id: userId, email: fixtureEmail, aud: 'authenticated', role: 'authenticated', user_metadata: {}, app_metadata: {}, created_at: '2026-01-01T00:00:00Z' }

  await page.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin === app.origin) {
      // A test must explicitly intercept any local write endpoint it exercises.
      if (req.method() === 'GET' || req.method() === 'HEAD') return route.continue()
      return route.abort()
    }
    if (url.origin !== 'https://leo-fixtures.example.test') return route.abort()
    const headers = { 'access-control-allow-origin': app.origin }
    if (req.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: {
        ...headers, 'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS',
        'access-control-allow-headers': req.headers()['access-control-request-headers'] || '*',
      } })
    }
    const rest = url.pathname
    const json = (status, body) => route.fulfill({ status, headers, json: body })
    if (rest === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
      const data = req.postDataJSON()
      if (data.email !== fixtureEmail || data.password !== fixturePassword) {
        return json(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
      }
      return json(200, { access_token: fixtureToken, token_type: 'bearer', refresh_token: 'fixture-refresh', expires_in: 3600, user })
    }
    if (req.headers().authorization !== `Bearer ${fixtureToken}`) return json(401, { message: 'Fixture session required' })
    if (rest === '/rest/v1/users_profile' && req.method() === 'GET') return json(200, [profile])
    if (rest === '/rest/v1/course_progress') {
      if (req.method() === 'POST') {
        const row = req.postDataJSON()
        if (row.user_id !== userId || row.module_id !== 'parents' || !row.completed) return json(400, { message: 'Unexpected progress write' })
        progress.add(row.lesson_id)
        return route.fulfill({ status: 201, headers })
      }
      if (req.method() === 'GET') return json(200, [...progress].map(lesson_id => ({ lesson_id })))
    }
    if (rest === '/rest/v1/assessment_scores' && req.method() === 'GET') return json(200, [])
    if (rest === '/rest/v1/purchases' && req.method() === 'GET') return json(200, purchase ? [purchase] : [])
    return json(404, { message: 'Unexpected fixture request' })
  })

  return {
    progress,
    completePayment() {
      purchase = { tier: 'journey', payment_status: 'completed' }
      profile.selected_tier = profile.user_type = 'journey'
    },
  }
}

export async function signIn(page, redirect = '/dashboard') {
  await page.goto(`/login?redirect=${encodeURIComponent(redirect)}`)
  await page.getByPlaceholder('you@company.com').fill(fixtureEmail)
  await page.locator('input[type="password"]').fill(fixturePassword)
  await page.locator('form button[type="submit"]').click()
}
