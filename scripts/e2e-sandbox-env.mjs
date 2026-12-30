// Fail before browsers or DB calls: only the runner-local CLI stack is accepted.
function roleOf(key) {
  try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role }
  catch { return null }
}
export function assertSandboxEnv(env = process.env) {
  if (env.E2E_LOCAL_STACK !== 'yes' || env.PW_SANDBOX !== '1' ||
      env.NEXT_PUBLIC_SUPABASE_URL !== 'http://127.0.0.1:54321' ||
      env.NEXT_PUBLIC_APP_URL !== 'http://localhost:3000' || env.TEST_BASE_URL) {
    throw new Error('RELEASE BLOCKED: an explicitly started loopback Supabase and fresh localhost app are required')
  }
  if (roleOf(env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '') !== 'anon' ||
      roleOf(env.SUPABASE_SERVICE_ROLE_KEY || '') !== 'service_role') {
    throw new Error('RELEASE BLOCKED: runner-local CLI anon and service_role keys are required')
  }
  if (env.RESEND_API_KEY || env.EMAIL_PROVIDER_API_KEY || env.SUPABASE_ACCESS_TOKEN || env.SUPABASE_DB_PASSWORD) {
    throw new Error('RELEASE BLOCKED: email or hosted project credentials must not be present')
  }
}
export function assertStripeTestEnv(env = process.env) {
  // Identify the missing setting without ever logging credential values.
  const invalid = []
  if (!/^(?:rk|sk)_test_[A-Za-z0-9]+$/.test(env.STRIPE_SECRET_KEY || '')) {
    invalid.push('E2E_SANDBOX_STRIPE_SECRET_KEY')
  }
  if (!/^pk_test_[A-Za-z0-9]+$/.test(env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')) {
    invalid.push('E2E_SANDBOX_STRIPE_PUBLISHABLE_KEY')
  }
  if (!env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_')) invalid.push('local webhook signing secret')
  if (invalid.length) throw new Error('RELEASE BLOCKED: missing or invalid test settings: ' + invalid.join(', '))
}
