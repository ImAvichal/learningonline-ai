import test from 'node:test'
import assert from 'node:assert/strict'
import { assertSandboxEnv, assertStripeTestEnv } from './e2e-sandbox-env.mjs'
import { validateRequiredReport } from './e2e-report.mjs'
const jwt = role => 'fixture.' + Buffer.from(JSON.stringify({role})).toString('base64url') + '.fixture'
const safe={
  E2E_LOCAL_STACK:'yes',PW_SANDBOX:'1',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',
  NEXT_PUBLIC_APP_URL:'http://localhost:3000',
  NEXT_PUBLIC_SUPABASE_ANON_KEY:jwt('anon'),SUPABASE_SERVICE_ROLE_KEY:jwt('service_role'),
}
test('local auth does not require hosted or Stripe credentials',()=>assert.doesNotThrow(()=>assertSandboxEnv(safe)))
for (const [name,patch] of [
  ['unstarted stack',{E2E_LOCAL_STACK:''}],['wrong role',{SUPABASE_SERVICE_ROLE_KEY:jwt('anon')}],
  ['missing local key',{SUPABASE_SERVICE_ROLE_KEY:''}],
  ['remote Supabase',{NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co'}],
  ['remote app target',{TEST_BASE_URL:'https://www.learningonline.ai'}],
  ['wrong port',{NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54322'}],
  ['production callback',{NEXT_PUBLIC_APP_URL:'https://www.learningonline.ai'}],
  ['email credential',{RESEND_API_KEY:'blocked'}],['hosted project link credential',{SUPABASE_ACCESS_TOKEN:'blocked'}],
]) test('rejects '+name,()=>assert.throws(()=>assertSandboxEnv({...safe,...patch}),/RELEASE BLOCKED/))
const stripe={STRIPE_SECRET_KEY:'sk_test_fixture',NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'pk_test_fixture',STRIPE_WEBHOOK_SECRET:'whsec_fixture'}
test('payment independently requires test keys',()=>{
  assert.doesNotThrow(()=>assertStripeTestEnv(stripe))
  assert.throws(()=>assertStripeTestEnv({}),/RELEASE BLOCKED/)
  assert.throws(()=>assertStripeTestEnv({...stripe,STRIPE_SECRET_KEY:'sk_live_fixture'}),/RELEASE BLOCKED/)
  assert.throws(()=>assertStripeTestEnv({...stripe,NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'pk_live_fixture'}),/RELEASE BLOCKED/)
})
test('restricted sandbox keys work with a test publishable key and local webhook secret',()=>{
  const restricted={...stripe,STRIPE_SECRET_KEY:'rk_test_fixture'}
  assert.doesNotThrow(()=>assertStripeTestEnv(restricted))
  assert.throws(()=>assertStripeTestEnv({...restricted,NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'pk_live_fixture'}),/RELEASE BLOCKED/)
  assert.throws(()=>assertStripeTestEnv({...restricted,STRIPE_WEBHOOK_SECRET:''}),/RELEASE BLOCKED/)
})
test('rejects live, misplaced and malformed credentials without printing their values',()=>{
  for(const key of ['rk_live_fixture','sk_live_fixture','pk_test_fixture','rk_test_','rk_test_…','rk_test_a b','sk_test_fixture\n','other_test_fixture']){
    assert.throws(()=>assertStripeTestEnv({...stripe,STRIPE_SECRET_KEY:key}),err=>
      err.message.includes('RELEASE BLOCKED') && err.message.includes('E2E_SANDBOX_STRIPE_SECRET_KEY') && !err.message.includes(key))
  }
  assert.throws(()=>assertStripeTestEnv({...stripe,NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:'rk_test_fixture'}),/E2E_SANDBOX_STRIPE_PUBLISHABLE_KEY/)
})
const projects=['chromium','mobile-chrome']
const good=()=>({suites:[{specs:Array.from({length:27},()=>({file:'sample-smoke.spec.js',tests:projects.map(projectName=>({
  projectName,status:'expected',expectedStatus:'passed',results:[{status:'passed'}],
}))}))}],stats:{expected:54,unexpected:0,skipped:0,flaky:0}})
test('accepts full passing smoke baseline in both projects',()=>assert.equal(validateRequiredReport(good(),'smoke'),54))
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
test('auth cannot pass on smoke evidence alone',()=>{
  assert.throws(()=>validateRequiredReport(good(),'auth'),/missing required suite/)
})

test('auth passing evidence cannot substitute for payment',()=>{
  const r=good();r.suites[0].specs.forEach(s=>{s.file='journey-learner.spec.js'})
  assert.throws(()=>validateRequiredReport(r,'payment'),/missing required suite/)
})
