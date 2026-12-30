// Hosted Stripe test checkout on this commit's localhost app only.
import Stripe from 'stripe'
import { randomUUID } from 'node:crypto'
import { test, expect, login } from './sandbox-test'
import { assertStripeTestEnv } from '../../scripts/e2e-sandbox-env.mjs'

// A retry can never satisfy the release gate. Avoid repeated sandbox purchases.
test.describe.configure({ retries: 0 })

async function stripeTestClient() {
  assertStripeTestEnv()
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

async function payWithTestCard(page, region) {
  // Checkout mounts after navigation. Wait for a visible field in the hosted
  // document or its Stripe frames before choosing the correct input.
  const locate = async selector => {
    for (const frame of page.frames()) {
      if (frame !== page.mainFrame() && !/^https:\/\/([a-z0-9-]+\.)*stripe\.com\//.test(frame.url())) continue
      const input = frame.locator(selector).filter({visible:true}).first()
      if (await input.isVisible()) return input
    }
  }
  const field = async (selector, value, placeholder) => {
    const candidates = selector + ',input[placeholder="' + placeholder + '"]'
    await expect.poll(async () => {
      if (await locate(candidates)) return true
      const card = page.getByRole('button', {name:/^Card$/i}).first()
      if (selector.includes('cardNumber') && await card.isVisible() && await card.getAttribute('aria-expanded') !== 'true') {
        await card.click({timeout:3000})
      }
      return false
    }, {timeout:20000, message:'Stripe field did not appear: ' + selector.split(',')[0]}).toBe(true)
    await (await locate(candidates)).fill(value)
  }
  await field('#cardNumber, input[name="cardNumber"], input[autocomplete="cc-number"]', '4242424242424242', '1234 1234 1234 1234')
  await field('#cardExpiry, input[name="cardExpiry"], input[autocomplete="cc-exp"]', '1235', 'MM / YY')
  await field('#cardCvc, input[name="cardCvc"], input[autocomplete="cc-csc"]', '123', 'CVC')
  const name = page.locator('#billingName, input[name="billingName"], input[autocomplete="cc-name"]').first()
  if (await name.isVisible()) await name.fill('Sandbox Learner')
  const country = page.locator('select[name="billingCountry"], #billingCountry').first()
  if (await country.isVisible()) await country.selectOption(region)
  const address = page.locator('#billingAddressLine1, input[name="billingAddressLine1"]').first()
  if (await address.isVisible()) await address.fill('1 Test Street')
  const city = page.locator('#billingLocality, input[name="billingLocality"]').first()
  if (await city.isVisible()) await city.fill(region==='IN'?'Mumbai':'Manila')
  const state = page.locator('select[name="billingAdministrativeArea"], #billingAdministrativeArea').first()
  if (await state.isVisible()) await state.selectOption({ label: region==='IN'?'Maharashtra':'Metro Manila' })
  const postcode = page.locator('#billingPostalCode, input[name="billingPostalCode"], input[autocomplete="postal-code"]').first()
  if (await postcode.isVisible()) await postcode.fill(region==='IN'?'400001':'1000')
  // Stripe can render the label using an accessible name or animated spans.
  // Restrict fallback submit controls to the hosted card checkout form.
  const pay = page.getByRole('button', {name:/^pay\b(?! with)/i})
    .or(page.locator('button.SubmitButton,button[data-testid="hosted-payment-submit-button"]'))
    .or(page.locator('form').filter({has:page.locator('input[autocomplete="cc-number"], #cardNumber')})
      .locator('button[type="submit"]')).filter({visible:true})
  let submitted = false
  try {
    await pay.click({timeout:15000})
    submitted = true
    await page.waitForURL(/^http:\/\/localhost:3000\/success(?:\?|$)/, {timeout:45000})
  } catch {
    // Only static UI labels and validity flags. Never log URLs or field values.
    const fields = await page.locator('input:visible,select:visible').evaluateAll(nodes =>
      nodes.map(n=>[n.autocomplete || n.name || n.type, n.validity.valid && n.getAttribute('aria-invalid')!=='true',Boolean(n.value)]))
    const buttons = await page.locator('button:visible').evaluateAll(nodes=>nodes.map(n=>
      [n.type,n.disabled,(n.getAttribute('aria-label')||n.innerText||'').replace(/[^a-zA-Z ]/g,'').slice(0,32)]))
    const hints = await page.locator('body').evaluate(n=>n.innerText.match(/declined|invalid|incomplete|verification|captcha|try again|processing|please enter|not supported|temporarily unavailable|incorrect|expired|test mode/ig))
    console.log('Hosted checkout controls', JSON.stringify(buttons))
    console.log('Hosted checkout fields', JSON.stringify(fields))
    console.log('Hosted checkout validation', JSON.stringify(hints))
    throw new Error(submitted ? 'Stripe did not return to success' : 'Could not activate the hosted payment button')
  }
}

for (const [region, currency, amount] of [['IN','inr',49900],['PH','php',33000]]) {
test(region + ' hosted Professionals purchase preserves currency, grants access and survives replay', async ({ page, sandbox }) => {
  // Stand in for Vercel only on the isolated loopback app, never on Stripe.
  await page.route(/^http:\/\/localhost:3000\/api\/(region|create-checkout-session)(?:\?|$)/, route =>
    route.continue({ headers: { ...route.request().headers(), 'x-vercel-ip-country':region } }))
  test.setTimeout(120000)
  const stripe = await stripeTestClient()
  // This account has complimentary Journey access but has not purchased it.
  const account = await sandbox.account({ tier: 'journey', trial: true })
  await login(page, account)
  await page.goto('/checkout?tier=journey')
  const consent = page.getByRole('dialog', {name:'Cookie consent'})
  await consent.getByRole('button', {name:'Reject non-essential'}).click({timeout:10000})
  await expect(consent).toBeHidden()
  await expect(page.getByText(region==='IN'?'₹499 INR':'₱330 PHP',{exact:true})).toBeVisible()
  const payButton = page.getByRole('button', { name: /Continue to Stripe to review your total/i })
  await expect(payButton).toBeVisible()
  await payButton.evaluate(button => button.scrollIntoView({block:'center',behavior:'instant'}))
  const [created] = await Promise.all([
    page.waitForResponse(r => r.url()==='http://localhost:3000/api/create-checkout-session' && r.request().method()==='POST', {timeout:30000}),
    payButton.click({timeout:15000}),
  ])
  expect(created.ok()).toBeTruthy()
  // Cross-origin navigation discards the response body. Verify the session
  // the learner actually reached directly against the Stripe API.
  await page.waitForURL(/^https:\/\/checkout\.stripe\.com\//, {timeout:30000,waitUntil:'domcontentloaded'})
  const id = sessionId(page.url())
  const session = await stripe.checkout.sessions.retrieve(id)
  // Check these hard safety boundaries BEFORE filling any payment details.
  expect(session.livemode).toBe(false)
  expect(session.mode).toBe('payment')
  expect(session.client_reference_id).toBe(account.id)
  expect(session.metadata?.tierId).toBe('pro')
  expect(session.metadata?.interval).toBe('one_time')
  expect(session.metadata?.region).toBe(region)
  expect(session.currency).toBe(currency)
  expect(session.amount_total).toBe(amount)
  expect(session.cancel_url).toBe('http://localhost:3000/checkout?tier=pro&cancelled=true')
  expect(session.success_url).toContain('http://localhost:3000/success')
  await payWithTestCard(page,region)
  await expect(page).toHaveURL(/http:\/\/localhost:3000\/success/, { timeout: 60000 })
  await expect(page.getByRole('link', { name: /Start Learning/i })).toBeVisible({timeout: 30000})
  const paidSession = await stripe.checkout.sessions.retrieve(id)
  expect(paidSession.livemode).toBe(false)
  expect(paidSession.payment_status).toBe('paid')
  const purchases = async () => {
    const { data, error } = await sandbox.admin.from('purchases')
      .select('tier,payment_status,stripe_session_id,region,currency,amount,billing_interval').eq('user_id', account.id).eq('stripe_session_id', id)
    if (error) throw new Error(error.message)
    return data
  }
  await expect.poll(purchases).toEqual([{tier:'pro',payment_status:'completed',stripe_session_id:id,region,currency,amount,billing_interval:'one_time'}])
  const profile = async () => {
    const { data, error } = await sandbox.admin.from('users_profile')
      .select('selected_tier,journey_expires_at').eq('id', account.id).single()
    if (error) throw new Error(error.message)
    return data
  }
  await expect.poll(profile).toEqual({selected_tier:'pro',journey_expires_at:null})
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

  // Deliver a delayed legacy event after Pro. It cannot lower access.
  const oldSession = {...paidSession, id:'cs_test_old_'+randomUUID(),
    metadata:{...paidSession.metadata,tierId:'journey'}}
  const older = JSON.stringify({id:'evt_fixture_'+randomUUID(),object:'event',
    type:'checkout.session.completed',livemode:false,data:{object:oldSession}})
  const oldSig = stripe.webhooks.generateTestHeaderString({payload:older,secret:process.env.STRIPE_WEBHOOK_SECRET})
  const late=await page.request.post('/api/stripe-webhook',{data:older,headers:{'stripe-signature':oldSig,'content-type':'application/json'}})
  expect(late.ok()).toBeTruthy()
  await expect.poll(profile).toEqual({selected_tier:'pro',journey_expires_at:null})
  const replay=await page.request.post('/api/verify-checkout',{data:{session_id:id},headers:{authorization:'Bearer '+await sandbox.token(account)}})
  expect(replay.ok()).toBeTruthy()
  await expect.poll(profile).toEqual({selected_tier:'pro',journey_expires_at:null})
  await expect.poll(async () => (await purchases()).length).toBe(1)
})

}

test('Pro upgrade credits only a completed Journey purchase in matching currency', async ({ request, sandbox }) => {
  const stripe = await stripeTestClient()
  const account = await sandbox.account({tier:'journey',paid:true})
  const prior = await sandbox.admin.from('purchases').update({amount:4900}).eq('user_id', account.id).eq('tier','journey')
  if (prior.error) throw new Error(prior.error.message)
  const token = await sandbox.token(account)
  for (const [region,currency,amount] of [['AU','aud',10000],['US','usd',9900],['IN','inr',49900],['PH','php',33000]]) {
    const response = await request.post('/api/create-checkout-session',{
      headers:{authorization:'Bearer '+token,'x-vercel-ip-country':region},data:{tierId:'pro',displayedCurrency:currency.toUpperCase()},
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
