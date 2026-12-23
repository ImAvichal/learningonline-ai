// Fail closed before launching any browser or touching a database.
const REQUIRED = [
  'E2E_SANDBOX_PROJECT_REF', 'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY',
  'STRIPE_SECRET_KEY', 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'STRIPE_WEBHOOK_SECRET',
]
const PRODUCTION_PROJECT = 'iydwtqfnpstpjsesqtdo'

export function assertSandboxEnv(env = process.env) {
  const missing = REQUIRED.filter(name => !env[name]?.trim())
  if (missing.length) throw new Error('RELEASE BLOCKED: configure isolated sandbox values: ' + missing.join(', '))
  if (env.E2E_SANDBOX_APPROVED !== 'yes') throw new Error('RELEASE BLOCKED: sandbox owner must confirm isolation and disabled email delivery')
  const ref = env.E2E_SANDBOX_PROJECT_REF
  if (!/^[a-z0-9]{20}$/.test(ref) || ref === PRODUCTION_PROJECT ||
      env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '') !== 'https://' + ref + '.supabase.co') {
    throw new Error('RELEASE BLOCKED: the Supabase URL must equal the explicitly approved non-production project reference')
  }
  if (!env.STRIPE_SECRET_KEY.startsWith('sk_test_') ||
      !env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.startsWith('pk_test_') ||
      !env.STRIPE_WEBHOOK_SECRET.startsWith('whsec_')) {
    throw new Error('RELEASE BLOCKED: Stripe test-mode keys and local webhook signing secret are required')
  }
  if (env.PW_SANDBOX !== '1' || env.TEST_BASE_URL || env.NEXT_PUBLIC_APP_URL !== 'http://localhost:3000') {
    throw new Error('RELEASE BLOCKED: sandbox tests must launch this checkout locally; remote TEST_BASE_URL is prohibited')
  }
  if (env.RESEND_API_KEY || env.EMAIL_PROVIDER_API_KEY) {
    throw new Error('RELEASE BLOCKED: email provider credentials must not be present')
  }
}
