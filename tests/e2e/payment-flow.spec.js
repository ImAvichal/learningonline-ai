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
  // The order summary, payment form and card inputs can be separate Stripe frames.
  const stripeFrames = () => page.frames().filter(f => /^https:\/\/([a-z0-9-]+\.)*stripe\.com\//.test(f.url()))
  async function findVisible(getLocator) {
    for (const frame of stripeFrames()) {
      const input = getLocator(frame).filter({visible:true}).first()
      if (await input.isVisible()) return input
    }
  }
  const locate = selector => findVisible(frame => frame.locator(selector))
  async function ready(find, label) {
    let target
    await expect.poll(async () => {
      target = await find()
      return Boolean(target)
    }, {timeout:20000, message:'Missing Stripe control: '+label}).toBe(true)
    return target
  }
  const optional = async (selector, value) => {
    const input = await locate(selector)
    if (input) await input.fill(value)
  }
  const number = '#cardNumber, input[name="cardNumber"], input[autocomplete="cc-number"], input[placeholder="1234 1234 1234 1234"]'
  const expiry = '#cardExpiry, input[name="cardExpiry"], input[autocomplete="cc-exp"], input[placeholder="MM / YY"]'
  const cvc = '#cardCvc, input[name="cardCvc"], input[autocomplete="cc-csc"], input[placeholder="CVC"]'
  try {
    let opened = false
    const first = await ready(async () => {
      const input = await locate(number)
      if (!input && !opened) {
        const card = await findVisible(f=>f.getByRole('button',{name:/^Card$/i}).or(f.getByText(/^Card$/i)))
        if (card && await card.getAttribute('aria-expanded') !== 'true') {
          await card.click({timeout:3000})
          opened = true
        }
      }
      return input
    },'card number')
    await first.fill('4242424242424242')
    await (await ready(()=>locate(expiry),'expiry')).fill('1235')
    await (await ready(()=>locate(cvc),'security code')).fill('123')
    await optional('input#billingName, input[name="billingName"], input[autocomplete~="cc-name"], input[autocomplete~="name"], input#Field-nameInput','Sandbox Learner')
    const country = await locate('select[name="billingCountry"], select#billingCountry, select[autocomplete~="country"], select#Field-countryInput')
    if (country) await country.selectOption(region,{timeout:5000})
    await optional('input#billingAddressLine1, input[name="billingAddressLine1"], input[autocomplete~="address-line1"]','1 Test Street')
    await optional('input#billingLocality, input[name="billingLocality"], input[autocomplete~="address-level2"]',region==='IN'?'Mumbai':'Manila')
    const state = await locate('select[name="billingAdministrativeArea"], select#billingAdministrativeArea, select[autocomplete~="address-level1"]')
    if (state) {
      const option = state.locator('option').filter({hasText:region==='IN'?/Maharashtra/i:/Metro Manila|National Capital Region/i}).first()
      if (await option.count()) await state.selectOption(await option.elementHandle(),{timeout:5000})
    }
    await optional('input#billingPostalCode, input[name="billingPostalCode"], input[autocomplete~="postal-code"], input#Field-postalCodeInput',region==='IN'?'400001':'1000')
    // Only the card form's submit button. "Pay securely with Link" starts a
    // separate wallet flow and must never be selected by this card test.
    const pay = await ready(()=>findVisible(f=>f.locator('button[type="submit"]')
      .and(f.getByRole('button',{name:/^Pay(?:$|\s+[₹₱0-9]|\s+(?:INR|PHP))/i}))),'payment button')
    await pay.click({timeout:15000})
    await page.waitForURL(/^http:\/\/localhost:3000\/success(?:\?|$)/,{timeout:45000})
  } catch (error) {
    // Static control labels and validity flags only. No URLs or form values.
    for (const frame of stripeFrames()) {
      const controls = await frame.locator('input:visible,select:visible,button:visible').evaluateAll(nodes=>nodes.map(n=>
        n.tagName==='BUTTON' ? [n.type,n.disabled,(n.getAttribute('aria-label')||n.innerText||'').replace(/[^a-zA-Z ]/g,'').slice(0,32)]
          : [n.autocomplete || n.name || n.type, n.validity.valid && n.getAttribute('aria-invalid')!=='true',Boolean(n.value)])).catch(()=>[])
      const hints = await frame.locator('body').evaluate(n=>n.innerText.match(/declined|invalid|incomplete|verification|captcha|try again|processing|please enter|not supported|temporarily unavailable|incorrect|expired|test mode|failed|cannot be used|unable to|enter a valid|insufficient|couldn.t|security check|blocked|not allowed|an error|problem|try another|please check|something went wrong|unable to verify/ig),null,{timeout:1000}).catch(()=>null)
      if (controls.length || hints) console.log('Hosted checkout controls',JSON.stringify({controls,hints}))
    }
    if (error.message.includes('Missing Stripe control:')) throw error
    throw new Error('Hosted checkout stopped during '+error.message.split(':')[0].slice(0,50))
  }
}

async function payWithTestUPI(page) {
  // The caller already verified the test account, cs_test session, INR total
  // and user. Only operate on Stripe's hosted test UI, never a real UPI URI.
  const owned = url => /^https:\/\/([a-z0-9-]+\.)*stripe\.com\//.test(url)
  async function find(selector) {
    for (const frame of page.frames().filter(f=>owned(f.url()))) {
      const target = selector(frame).filter({visible:true}).first()
      if (await target.isVisible()) return target
    }
  }
  const control = async (selector, label) => {
    let result
    await expect.poll(async () => {
      result = await find(selector)
      return Boolean(result)
    },{timeout:15000,message:'Missing UPI '+label}).toBe(true)
    return result
  }

  let stage = 'selection'
  try {
    const choice = await control(f=>f.getByText(/\bUPI\b/i)
      .or(f.getByRole('radio',{name:/\bUPI\b/i}))
      .or(f.locator('button[aria-label*="UPI" i],label[for*="upi" i],img[alt="UPI" i]')),stage)
    await choice.click({timeout:5000})
    stage = 'billing'
    const billing = key => control(f=>f.locator('[autocomplete~="'+key+'"]'),key)
    const country = await billing('country')
    if (await country.isEnabled()) await country.selectOption('IN',{timeout:5000})
    await expect(country).toHaveValue('IN')
    await (await billing('name')).fill('Sandbox Learner')
    await (await billing('address-line1')).fill('1 Test Street')
    await (await billing('address-level2')).fill('Mumbai')
    await (await billing('postal-code')).fill('400001')
    // Stripe can render both a text and select control with address-level1.
    // Use its actual select field; the text input cannot receive selectOption.
    const state = await control(f=>f.locator('select[autocomplete~="address-level1"]'),'state select')
    await state.selectOption({label:'Maharashtra'},{timeout:5000})
    await expect(state.locator('option:checked')).toHaveText('Maharashtra')
    stage = 'submit'
    const pay = await control(f=>f.locator('button[type="submit"]').filter({hasText:/Pay|Continue/i}),stage)
    await pay.click({timeout:10000})
    // Use only Stripe's own sandbox simulator. The mobile browser offers a
    // QR alternative to opening a banking app installed on a real phone.
    stage = 'sandbox handoff'
    let selectedQR = false
    const scan = await control(f => f.getByRole('button',{name:/Simulate scan/i})
      .or(f.getByText(/Pay with (?:a )?QR code/i)),stage)
    if (/QR code/i.test(await scan.innerText())) {
      await scan.click({timeout:5000})
      selectedQR = true
    }
    stage = 'simulate scan'
    const simulate = selectedQR ? await control(f=>f.getByRole('button',{name:/Simulate scan/i}),stage) : scan
    // The QR simulator can launch a separate browser tab. Attach the page
    // listener before scanning, then inspect all Stripe-hosted frames/tabs.
    const scanOnce = async () => {
      const opened = page.context().waitForEvent('page',{timeout:5000}).catch(()=>null)
      await simulate.click({timeout:8000})
      const popup = await opened
      if (popup) await popup.waitForLoadState('domcontentloaded',{timeout:12000}).catch(()=>{})
    }
    await scanOnce()
    stage = 'test authorisation'
    let confirm
    const authorise = async () => {
      for (const tab of page.context().pages()) {
        for (const f of tab.frames().filter(f=>owned(f.url()))) {
          const button = f.getByRole('button',{name:/^(?:authori[sz]e|succeed|approve|complete)(?: |$)/i})
            .or(f.getByRole('link',{name:/^(?:authori[sz]e|succeed|approve|complete)(?: |$)/i})).filter({visible:true}).first()
          if (await button.isVisible()) { confirm = button; return true }
        }
      }
      return false
    }
    // If the test-scan popup did not open (eg a browser popup delay), retry
    // only the QR scan in the same test-mode session, never the charge.
    try {
      await expect.poll(authorise,{timeout:12000,message:'Missing Stripe UPI simulator approval'}).toBe(true)
    } catch (error) {
      if (await simulate.isVisible()) {
        await scanOnce()
        await expect.poll(authorise,{timeout:22000,message:'Missing Stripe UPI simulator approval after rescan'}).toBe(true)
      } else {
        throw error
      }
    }
    await confirm.click({timeout:10000})
    stage = 'return'
    await page.waitForURL(/^http:\/\/localhost:3000\/success(?:\?|$)/,{timeout:35000})
  } catch (error) {
    console.log('UPI stage',stage,error.name, error.message.match(/Missing (?:Stripe UPI simulator approval|UPI [a-z0-9-]+)/i)?.[0] || '')
    console.log('UPI simulator window origins',JSON.stringify(page.context().pages().flatMap(t=>t.frames()).map(f=>{try{return new URL(f.url()).origin}catch{return 'unknown'}}).filter((v,i,a)=>a.indexOf(v)===i)))
    for (const f of page.context().pages().flatMap(t=>t.frames()).filter(f=>owned(f.url()))) {
      const labels = await f.locator('body').evaluate(el=>el.innerText.match(/INR|USD|India|United States|card|expand|more|Google Pay|UPI|scan|QR code|pay now|pay with|approve|authori[sz]e|complete|test payment|succeed|expire|fail|invalid|enter|required|country|postal|declined|unavailable|verify|redirect|select|phone number|bank|processing|simulate|confirm|submit/ig),null,{timeout:1000}).catch(()=>null)
      const controls = await f.locator('a:visible, button:visible, input:visible, select:visible, [role=radio]:visible, [role=tab]:visible').evaluateAll(ns=>ns.map(n=>[
        n.type, n.disabled, n.getAttribute('autocomplete'), n.validity?.valid,Boolean(n.value),
        (n.getAttribute('aria-label') || n.innerText || '').replace(/[^a-zA-Z ]/g,'').slice(0,32)
      ])).catch(()=>[])
      if (labels || controls.length) console.log('UPI screen markers',JSON.stringify({labels,controls}))
    }
    throw new Error('Stripe sandbox UPI stopped at '+stage)
  }
}

for (const [region, currency, amount, method] of [['IN','inr',49900,'card'],['PH','php',33000,'card'],['IN','inr',49900,'upi']]) {
test(region + ' ' + method + ' hosted Professionals purchase preserves currency, grants access and survives replay', async ({ page, sandbox }) => {
  // Stand in for Vercel only on the isolated loopback app, never on Stripe.
  await page.route(/^http:\/\/localhost:3000\/api\/(region|create-checkout-session)(?:\?|$)/, route =>
    route.continue({ headers: { ...route.request().headers(), 'x-vercel-ip-country':region === 'PH' || method === 'upi' ? 'SG' : region } }))
  test.setTimeout(120000)
  const stripe = await stripeTestClient()
  // This account has complimentary Journey access but has not purchased it.
  const account = await sandbox.account({ tier: 'journey', trial: true, market: region })
  await login(page, account)
  await page.goto('/checkout?tier=journey')
  const consent = page.getByRole('dialog', {name:'Cookie consent'})
  await consent.getByRole('button', {name:'Reject non-essential'}).click({timeout:10000})
  await expect(consent).toBeHidden()
  if (region === 'PH' || method === 'upi') {
    await page.getByRole('combobox',{name:'Billing country'}).selectOption(region)
    await page.getByRole('checkbox',{name:/I confirm this is my billing country/}).check()
  }
  await expect(page.getByText(region==='IN'?'₹499 INR':'₱330 PHP',{exact:true})).toBeVisible()
  await expect(page.getByText(/choose UPI at Stripe checkout/)).toHaveCount(region==='IN'?1:0)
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
  expect(session.billing_address_collection).toBe('required')
  expect(session.metadata?.billingChoice).toBe(region)
  expect(session.metadata?.billingSource).toBe(region === 'PH' || method === 'upi' ? 'declared' : 'detected')
  expect(session.currency).toBe(currency)
  expect(session.amount_total).toBe(amount)
  expect(session.payment_method_types).toContain('card')
  expect(session.payment_method_types.includes('upi')).toBe(region==='IN')
  expect(session.cancel_url).toBe('http://localhost:3000/checkout?tier=pro&cancelled=true')
  expect(session.success_url).toContain('http://localhost:3000/success')
  try {
    if (method === 'upi') await payWithTestUPI(page)
    else await payWithTestCard(page,region)
  } catch (error) {
    const current = await stripe.checkout.sessions.retrieve(id)
    console.log('Test session outcome',region,current.status,current.payment_status)
    throw error
  }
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
      expect(session.payment_method_types.includes('upi')).toBe(region==='IN')
      expect(session.metadata?.purchaseType).toBe(region==='AU'?'upgrade':'fresh')
    } finally {
      if (session.livemode === false && session.status === 'open') await stripe.checkout.sessions.expire(id)
    }
  }
})


test('unsupported network requires confirmed billing choice and consistent price before creating Stripe session',async ({request,sandbox})=>{
  const stripe=await stripeTestClient()
  const account=await sandbox.account({tier:'journey',trial:true})
  const token=await sandbox.token(account)
  const headers={authorization:'Bearer '+token,'x-vercel-ip-country':'SG'}
  for (const data of [
    {tierId:'pro',displayedCurrency:'AUD'},
    {tierId:'pro',billingChoice:'PH',displayedCurrency:'PHP'},
    {tierId:'pro',billingChoice:'IN',confirmBillingCountry:true,displayedCurrency:'PHP'},
    {tierId:'pro',billingChoice:'SG',confirmBillingCountry:true,displayedCurrency:'AUD'},
  ]) {
    expect((await request.post('/api/create-checkout-session',{headers,data})).status()).toBe(409)
  }
  for (const [region,currency,amount] of [['IN','inr',49900],['PH','php',33000]]) {
    const response=await request.post('/api/create-checkout-session',{headers,data:{tierId:'pro',billingChoice:region,confirmBillingCountry:true,displayedRegion:region,displayedCurrency:currency.toUpperCase(),amount:1}})
    expect(response.ok()).toBeTruthy()
    const id=sessionId((await response.json()).url)
    const session=await stripe.checkout.sessions.retrieve(id)
    try {
      expect(session.livemode).toBe(false)
      expect(session.currency).toBe(currency)
      expect(session.amount_subtotal).toBe(amount)
      expect(session.metadata?.detectedCountry).toBe('SG')
      expect(session.metadata?.billingChoice).toBe(region)
      expect(session.billing_address_collection).toBe('required')
    } finally {
      if (session.livemode === false && session.status === 'open') await stripe.checkout.sessions.expire(id)
    }
  }
})
