import test from 'node:test'
import assert from 'node:assert/strict'
import { assertSandboxEnv } from './e2e-sandbox-env.mjs'
import { validateRequiredReport } from './e2e-report.mjs'

const safe = {
  E2E_SANDBOX_APPROVED:'yes',PW_SANDBOX:'1',E2E_SANDBOX_PROJECT_REF:'abcdefghijklmnopqrst',
  NEXT_PUBLIC_SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY:'sandbox-anon',SUPABASE_SERVICE_ROLE_KEY:'sandbox-admin',
  STRIPE_SECRET_KEY:'sk_test_placeholder',NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'pk_test_placeholder',
  STRIPE_WEBHOOK_SECRET:'whsec_placeholder',NEXT_PUBLIC_APP_URL:'http://localhost:3000',
}
test('approved isolated project and Stripe test keys are accepted',()=>assert.doesNotThrow(()=>assertSandboxEnv(safe)))
for (const [name, patch] of [
  ['missing credentials',{SUPABASE_SERVICE_ROLE_KEY:''}],
  ['unapproved sandbox',{E2E_SANDBOX_APPROVED:''}],
  ['production ref',{E2E_SANDBOX_PROJECT_REF:'iydwtqfnpstpjsesqtdo',NEXT_PUBLIC_SUPABASE_URL:'https://iydwtqfnpstpjsesqtdo.supabase.co'}],
  ['wrong project URL',{NEXT_PUBLIC_SUPABASE_URL:'https://another-project.supabase.co'}],
  ['live Stripe secret',{STRIPE_SECRET_KEY:'sk_live_placeholder'}],
  ['live Stripe public key',{NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'pk_live_placeholder'}],
  ['remote target',{TEST_BASE_URL:'https://www.learningonline.ai'}],
  ['production callback URL',{NEXT_PUBLIC_APP_URL:'https://www.learningonline.ai'}],
  ['email credentials',{RESEND_API_KEY:'must-not-send'}],
]) test('rejects '+name,()=>assert.throws(()=>assertSandboxEnv({...safe,...patch}),/RELEASE BLOCKED/))

const projects=['chromium','mobile-chrome']
const good=()=>({suites:[{specs:Array.from({length:25},()=>({file:'sample-smoke.spec.js',tests:projects.map(projectName=>({
  projectName,status:'expected',expectedStatus:'passed',results:[{status:'passed'}],
}))}))}],stats:{expected:50,unexpected:0,skipped:0,flaky:0}})
test('accepts full passing smoke baseline in both projects',()=>assert.equal(validateRequiredReport(good(),'smoke'),50))
test('rejects missing required mobile project',()=>{
  const report=good();report.suites[0].specs[0].tests.pop()
  assert.throws(()=>validateRequiredReport(report,'smoke'),/missing required suite/)
})
test('rejects a skipped required test despite a green process exit',()=>{
  const report=good();report.suites[0].specs[0].tests[0].status='skipped';report.stats.skipped=1
  assert.throws(()=>validateRequiredReport(report,'smoke'),/RELEASE BLOCKED/)
})
test('rejects flaky, retried and expected-failure outcomes',()=>{
  for(const patch of [{status:'flaky'},{results:[{status:'failed'},{status:'passed'}]},{expectedStatus:'failed'}]){
    const report=good();Object.assign(report.suites[0].specs[0].tests[0],patch)
    assert.throws(()=>validateRequiredReport(report,'smoke'),/RELEASE BLOCKED/)
  }
})
test('sandbox cannot pass on smoke evidence alone',()=>{
  assert.throws(()=>validateRequiredReport(good(),'sandbox'),/missing required suite/)
})
