// Authenticated tests are isolated to an approved sandbox project, never live accounts.
import { test as base, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'
import { randomBytes, randomUUID } from 'node:crypto'
import { assertSandboxEnv } from '../../scripts/e2e-sandbox-env.mjs'

export const test = base.extend({
  page: async ({page},use) => {
    await page.route(url => /(^|\.)(googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|cookiebot\.com)$/.test(url.hostname), route=>route.abort())
    await use(page)
  },
  sandbox: async ({}, use) => {
    assertSandboxEnv()
    const options = { auth: { persistSession: false, autoRefreshToken: false } }
    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, options)
    const accounts = []
    const pendingSignups = []
    // Stripe's documented sandbox location suffix models the hosted page's
    // country independently of the localhost app's Vercel region fixture.
    const freshIdentity = (market = '') => ({email:'leo-e2e-'+randomUUID()+(market ? '+location_'+market : '')+'@example.invalid',password:'Test-'+randomBytes(18).toString('hex')+'!1'})
    const fail = (error, label) => { if (error) throw new Error(label + ': ' + error.message) }
    try {
      await use({
        admin,
        async account({ tier = 'parents', trial = false, paid = false, market = '' } = {}) {
          const {email,password} = freshIdentity(market)
          // Admin creation confirms this disposable test identity without a signup email.
          const { data, error } = await admin.auth.admin.createUser({
            email, password, email_confirm: true, user_metadata: { full_name: 'Sandbox Learner' },
          })
          fail(error, 'Create isolated test identity')
          const id = data.user.id
          accounts.push(id)
          const expiresAt = trial ? new Date(Date.now() + 86400000).toISOString() : null
          const profile = await admin.from('users_profile').upsert({
            id, email, full_name: 'Sandbox Learner', user_type: tier, selected_tier: tier,
            journey_expires_at: expiresAt, journey_reminder_sent_at: null,
          }, { onConflict: 'id' })
          fail(profile.error, 'Seed isolated test profile')
          if (paid) {
            const purchase = await admin.from('purchases').insert({
              user_id: id, tier, amount: tier === 'pro' ? 29900 : 14900, currency: 'aud',
              payment_status: 'completed', region: 'AU', stripe_session_id: 'fixture-' + randomUUID(),
            })
            fail(purchase.error, 'Seed isolated purchase')
          }
          return { id, email, password, expiresAt }
        },
        signupIdentity() {
          const identity = freshIdentity()
          pendingSignups.push(identity.email)
          return identity
        },
        async client(account) {
          const auth = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options)
          const { data, error } = await auth.auth.signInWithPassword({ email: account.email, password: account.password })
          fail(error, 'Get isolated test session')
          if (!data.session?.access_token) throw new Error('Missing test session')
          return {auth, token:data.session.access_token}
        },
        async token(account) {
          return (await this.client(account)).token
        },
      })
    } finally {
      // The database is a freshly created local stack; find only the exact disposable addresses generated here.
      if (pendingSignups.length) {
        const {data,error}=await admin.auth.admin.listUsers({page:1,perPage:1000})
        fail(error,'Find isolated signup fixture')
        for(const u of data.users) if(pendingSignups.includes(u.email) && !accounts.includes(u.id)) accounts.push(u.id)
      }
      // Only IDs specifically created by this fixture are ever removed.
      for (const id of accounts) {
        for (const table of ['course_progress', 'assessment_scores', 'purchases']) {
          const { error } = await admin.from(table).delete().eq('user_id', id)
          fail(error, 'Clean isolated ' + table)
        }
        const profile = await admin.from('users_profile').delete().eq('id', id)
        fail(profile.error, 'Clean isolated profile')
        const user = await admin.auth.admin.deleteUser(id)
        fail(user.error, 'Clean isolated identity')
      }
    }
  },
})

export async function login(page, account) {
  await page.goto('/login')
  await page.getByPlaceholder('you@company.com').fill(account.email)
  await page.locator('input[type="password"]').fill(account.password)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15000 })
}

export { expect }

