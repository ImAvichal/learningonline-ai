import fs from 'node:fs'
import assert from 'node:assert/strict'
import { billingRegion, resolveBillingQuote } from '../lib/commercial-region.mjs'
import { initialProfile } from '../lib/initial-profile.mjs'

const required = [
  'data/tiers.js',
  'lib/auth.js',
  'lib/email-safety.js',
  'lib/campaigns.js',
  'lib/emails.cancellation.js',
  'pages/checkout.js',
  'pages/api/create-checkout-session.js',
  'pages/api/verify-checkout.js',
  'pages/api/cron/journey-expiry.js',
  'pages/api/cron/commercial-health.js',
]
for (const file of required) if (!fs.existsSync(file)) throw new Error(`Missing required file: ${file}`)

const tiers = fs.readFileSync('data/tiers.js', 'utf8')
const api = fs.readFileSync('pages/api/create-checkout-session.js', 'utf8')
const auth = fs.readFileSync('lib/auth.js', 'utf8')
const campaignApi = fs.readFileSync('pages/api/admin/send-journey-campaign.js', 'utf8')
const campaignMailer = fs.readFileSync('lib/campaigns.js', 'utf8')
const cancellationMailer = fs.readFileSync('lib/emails.cancellation.js', 'utf8')
const emailSafety = fs.readFileSync('lib/email-safety.js', 'utf8')
const tierConfig = await import('data:text/javascript;base64,'+Buffer.from(tiers).toString('base64'))
assert.deepEqual(tierConfig.DISPLAY_ORDER,['parents','pro'])
assert.equal(tierConfig.TIERS.pro.modules.length,20)
for(const [region,currency,amount,label] of [['AU','AUD',149,'$149'],['US','USD',99,'US$99'],['IN','INR',499,'₹499'],['PH','PHP',330,'₱330']]){
  assert.deepEqual(billingRegion({'x-vercel-ip-country':region}),{region,country:region})
  assert.equal(tierConfig.REGIONAL_PRICING[region].currency,currency)
  assert.equal(tierConfig.REGIONAL_PRICING[region].plans.pro.oneTime.amount,amount)
  assert.equal(tierConfig.getPriceLabel('pro',region),label)
}
assert.equal(billingRegion({'x-country-code':'IN'}).region,null)
assert.equal(billingRegion({'x-vercel-ip-country':'GB'}).region,null)
assert.equal(resolveBillingQuote({'x-vercel-ip-country':'SG'},{billingChoice:'PH',confirmBillingCountry:true}).region,'PH')
assert.ok(resolveBillingQuote({'x-vercel-ip-country':'SG'},{billingChoice:'PH'}).error)
assert.ok(api.includes("price_1UrqgaLNOADyj0qsCiebRCog"))
assert.ok(api.includes("resolveBillingQuote(req.headers"))
assert.ok(api.includes("config.plans.pro.oneTime.amount * 100"))
assert.ok(!fs.readFileSync('pages/checkout.js','utf8').includes('grantAccess()'))
const now=Date.parse('2026-12-29T00:00:00Z')
const account={id:'fixture',email:'fixture@example.invalid',created_at:new Date(now).toISOString()}
const newAccount=initialProfile(account,now)
assert.equal(newAccount.selected_tier,'journey')
assert.equal(Date.parse(newAccount.journey_expires_at),now+30*24*60*60*1000)
const oldUnprovisioned=initialProfile({...account,created_at:'2026-10-01T00:00:00Z'},now)
assert.equal(oldUnprovisioned.selected_tier,'free')
assert.equal(oldUnprovisioned.journey_expires_at,null)
console.log('✓ Two public choices; regional catalogue amounts and explicit billing selection; server-verified checkout only')
const checks = [
  ['India Journey is ₹499', /amount:\s*499\s*,\s*label:\s*['"](?:₹|\\u20b9)499['"]/.test(tiers)],
  ['Philippines Journey is ₱330', /amount:\s*330\s*,\s*label:\s*['"](?:₱|\\u20b1)330['"]/.test(tiers)],
  ['Checkout identity verified server-side', api.includes('supabase.auth.getUser(accessToken)')],
  ['Account provisioning is authenticated and server-owned', auth.includes("fetch('/api/ensure-profile'") && fs.readFileSync('pages/api/ensure-profile.js','utf8').includes('db.auth.getUser(token)')],
  ['Campaign limited to expiring Journey trials', campaignApi.includes(".not('journey_expires_at', 'is', null)")],
  ['Campaigns fan out one recipient at a time', campaignApi.includes('for (const r of toSend)')],
  ['Email privacy guard rejects multi-recipient arrays', emailSafety.includes('to.length !== 1')],
  ['Email privacy guard rejects comma/semicolon lists', emailSafety.includes("recipient.includes(',')") && emailSafety.includes("recipient.includes(';')")],
  ['Campaign mailer uses privacy guard', campaignMailer.includes('privateRecipientPayload(to)')],
  ['Cancellation mailer uses privacy guard', cancellationMailer.includes('privateRecipientPayload(to)')],
  ['Hard-coded dev key removed', !auth.includes('loa_dev_avi_2025')],
]
let failed = false
for (const [name, ok] of checks) { console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) failed = true }
if (failed) process.exit(1)
