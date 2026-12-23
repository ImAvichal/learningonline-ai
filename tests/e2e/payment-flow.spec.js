// Hosted Stripe test checkout on this commit's localhost app only.
import Stripe from 'stripe'
import { randomUUID } from 'node:crypto'
import { test, expect, login } from './sandbox-test'

async function stripeTestClient() {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const balance = await stripe.balance.retrieve()
  if (balance.livemode !== false) throw new Error('RELEASE BLOCKED: Stripe is not in test mode')
  return stripe
}

function sessionId(url) {
  const address = new URL(url)
  if (address.hostname !== 'checkout.stripe.com' || address.protocol !== 'https:') {
    throw new Error('Expected Stripe hosted checkout on HTTPS')
  }
  const id = address.pathname.match(/cs_test_[a-zA-Z0-9]+/)?.[0]
  if (!id) throw new Error('RELEASE BLOCKED: no Stripe test-mode session ID')
  return id
}

async function payWithTestCard(page) {
  // The hosted page may place card fields either in the top page or an iframe.
  const field = async (selector, value, name) => {
    const direct = page.locator(selector).first()
    if (await direct.isVisible()) { await direct.fill(value); return }
    const frame = page.frameLocator('iframe[name*="card"]').first()
    await frame.getByPlaceholder(name).fill(value)
  }
  const card = page.getByRole('button', { name: /^Card$/i }).first()
  if (await card.isVisible()) await card.click()
  await field('#cardNumber, input[name="cardNumber"], input[autocomplete="cc-number"]', '4242424242424242', '1234 1234 1234 1234')
  await field('#cardExpiry, input[name="cardExpiry"], input[autocomplete="cc-exp"]', '1235', 'MM / YY')
  await field('#cardCvc, input[name="cardCvc"], input[autocomplete="cc-csc"]', '123', 'CVC')
  const name = page.locator('#billingName, input[name="billingName"], input[autocomplete="cc-name"]').first()
  if (await name.isVisible()) await name.fill('Sandbox Learner')
  const country = page.locator('select[name="billingCountry"], #billingCountry').first()
  if (await country.isVisible()) await country.selectOption('AU')
  const address = page.locator('#billingAddressLine1, input[name="billingAddressLine1"]').first()
  if (await address.isVisible()) await address.fill('1 Test Street')
  const city = page.locator('#billingLocality, input[name="billingLocality"]').first()
  if (await city.isVisible()) await city.fill('Sydney')
  const state = page.locator('select[name="billingAdministrativeArea"], #billingAdministrativeArea').first()
  if (await state.isVisible()) await state.selectOption({ label: 'New South Wales' })
  const postcode = page.locator('#billingPostalCode, input[name="billingPostalCode"], input[autocomplete="postal-code"]').first()
  if (await postcode.isVisible()) await postcode.fill('2000')
  await page.getByRole('button', { name: /^Pay/i }).click()
}

test('test-mode purchase grants lasting Journey; duplicate and old events do not downgrade Pro', async ({ page, sandbox }) => {
  test.setTimeout(120000)
  const stripe = await stripeTestClient()
  // This account has complimentary Journey access but has not purchased it.
  const account = await sandbox.account({ tier: 'journey', trial: true })
  await login(page, account)
  await page.goto('/checkout?tier=journey')
  const payButton = page.getByRole('button', { name: /Pay .* Securely/i })
  await expect(payButton).toBeVisible()
  const response = page.waitForResponse(r => r.url().endsWith('/api/create-checkout-session') && r.request().method() === 'POST')
  await payButton.click()
  const created = await response
  expect(created.ok()).toBeTruthy()
  const { url } = await created.json()
  const id = sessionId(url)
  const session = await stripe.checkout.sessions.retrieve(id)
  // Check these hard safety boundaries BEFORE filling any payment details.
  expect(session.livemode).toBe(false)
  expect(session.mode).toBe('payment')
  expect(session.client_reference_id).toBe(account.id)
  expect(session.metadata?.tierId).toBe('journey')
  expect(session.success_url).toContain('http://localhost:3000/success')
  await page.waitForURL(/https:\/\/checkout\.stripe\.com\//, { timeout: 20000 })
  await payWithTestCard(page)
  await expect(page).toHaveURL(/http:\/\/localhost:3000\/success/, { timeout: 60000 })
  await expect(page.getByRole('link', { name: /Start Learning/i })).toBeVisible({timeout: 30000})
  const paidSession = await stripe.checkout.sessions.retrieve(id)
  expect(paidSession.livemode).toBe(false)
  expect(paidSession.payment_status).toBe('paid')
  const purchases = async () => {
    const { data, error } = await sandbox.admin.from('purchases')
      .select('tier,payment_status,stripe_session_id').eq('user_id', account.id).eq('stripe_session_id', id)
    if (error) throw new Error(error.message)
    return data
  }
  await expect.poll(purchases).toEqual([{tier:'journey',payment_status:'completed',stripe_session_id:id}])
  const profile = async () => {
    const { data, error } = await sandbox.admin.from('users_profile')
      .select('selected_tier,journey_expires_at').eq('id', account.id).single()
    if (error) throw new Error(error.message)
    return data
  }
  await expect.poll(profile).toEqual({selected_tier:'journey',journey_expires_at:null})
  await page.getByRole('link', { name: /Start Learning/i }).click()
  await expect(page).toHaveURL(/\/dashboard/)
  await page.goto('/checkout?tier=journey')
  await expect(page.getByRole('heading', {name:/You already have access/i})).toBeVisible()

  // Deliver a locally signed duplicate event to the actual webhook route.
  const payload = JSON.stringify({
    id: 'evt_fixture_' + randomUUID(), object: 'event', type:'checkout.session.completed',
    livemode:false, data:{object:paidSession},
  })
  const signature = stripe.webhooks.generateTestHeaderString({payload, secret:process.env.STRIPE_WEBHOOK_SECRET})
  const webhook = await page.request.post('/api/stripe-webhook',{data:payload,headers:{'stripe-signature':signature,'content-type':'application/json'}})
  expect(webhook.ok()).toBeTruthy()
  await expect.poll(async () => (await purchases()).length).toBe(1)

  // Seed a later synthetic Pro purchase to isolate and test old-session replay.
  const pro = await sandbox.admin.from('purchases').insert({
    user_id:account.id,tier:'pro',amount:15000,currency:'aud',payment_status:'completed',
    region:'AU',stripe_session_id:'fixture-'+randomUUID(),
  })
  if (pro.error) throw new Error(pro.error.message)
  const upgraded = await sandbox.admin.from('users_profile').update({selected_tier:'pro',user_type:'pro'}).eq('id',account.id)
  if (upgraded.error) throw new Error(upgraded.error.message)
  const replay=await page.request.post('/api/verify-checkout',{data:{session_id:id},headers:{authorization:'Bearer '+await sandbox.token(account)}})
  expect(replay.ok()).toBeTruthy()
  await expect.poll(profile).toEqual({selected_tier:'pro',journey_expires_at:null})
  await expect.poll(async () => (await purchases()).length).toBe(1)
})

test('a browser payment_success query cannot grant paid access', async ({ page, sandbox }) => {
  const account = await sandbox.account()
  await login(page, account)
  await page.goto('/checkout?tier=pro&payment_success=true')
  await expect(page.getByRole('button', { name: /Pay .* Securely/i })).toBeVisible()
  const { data, error } = await sandbox.admin.from('users_profile').select('selected_tier').eq('id', account.id).single()
  if (error) throw new Error(error.message)
  expect(data.selected_tier).toBe('parents')
  const purchases = await sandbox.admin.from('purchases').select('id').eq('user_id', account.id)
  if (purchases.error) throw new Error(purchases.error.message)
  expect(purchases.data).toHaveLength(0)
})

test('Pro upgrade credits only a completed Journey purchase in matching currency', async ({ request, sandbox }) => {
  const stripe = await stripeTestClient()
  const account = await sandbox.account({tier:'journey',paid:true})
  const token = await sandbox.token(account)
  for (const [region,currency,amount] of [['AU','aud',15000],['US','usd',19900]]) {
    const response = await request.post('/api/create-checkout-session',{
      headers:{authorization:'Bearer '+token},data:{tierId:'pro',region},
    })
    expect(response.ok()).toBeTruthy()
    const id=sessionId((await response.json()).url)
    const session=await stripe.checkout.sessions.retrieve(id)
    try {
      expect(session.livemode).toBe(false)
      expect(session.currency).toBe(currency)
      expect(session.amount_subtotal).toBe(amount)
      expect(session.metadata?.purchaseType).toBe(region==='AU'?'upgrade':'fresh')
    } finally {
      if (session.livemode === false && session.status === 'open') await stripe.checkout.sessions.expire(id)
    }
  }
})
