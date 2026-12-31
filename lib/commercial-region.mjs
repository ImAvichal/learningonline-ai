// Vercel's trusted country is a hint, not a proof of residence. Never turn
// missing/unsupported geography into a confirmed Australian quote.
const SUPPORTED = new Set(['AU','US','IN','PH'])
export function billingRegion(headers = {}) {
  const raw = headers['x-vercel-ip-country']
  const normalized = typeof raw === 'string' ? raw.trim().toUpperCase() : ''
  const country = /^[A-Z]{2}$/.test(normalized) ? normalized : null
  return { country, region: SUPPORTED.has(country) ? country : null }
}

// Other markets retain the historical AUD price, but only as an explicit choice.
export function regionForChoice(choice) {
  return choice === 'OTHER' ? 'AU' : SUPPORTED.has(choice) ? choice : null
}


// Selection requires an explicit declaration, not a price/currency override.
// When a quote is auto-detected, the current server header must still match.
export function resolveBillingQuote(headers, body = {}) {
  const detected = billingRegion(headers)
  if (body.billingChoice !== undefined && body.billingChoice !== null) {
    const region = regionForChoice(body.billingChoice)
    if (!region || body.confirmBillingCountry !== true) {
      return { error: 'Select and confirm your billing country before paying.' }
    }
    return { ...detected, region, choice: body.billingChoice, source: 'declared' }
  }
  if (!detected.region) return { error: 'We could not determine your local price. Select your billing country.' }
  return { ...detected, choice: detected.region, source: 'detected' }
}

// Only newly tagged orders are assessed. The billing address is a declaration
// collected by Stripe; it is not identity or residence verification.
export function regionalBillingReview(session) {
  const choice = session?.metadata?.billingChoice
  if (!regionForChoice(choice)) return null
  const actual = session?.customer_details?.address?.country?.toUpperCase()
  if (!actual) return 'missing_billing_country'
  if (choice === 'OTHER') return SUPPORTED.has(actual) ? 'billing_country_mismatch' : null
  return actual !== choice ? 'billing_country_mismatch' : null
}

// Prices are in minor units. Keep cards available after a legacy upgrade credit
// and limit UPI to our Stripe account's one-time INR transaction range.
export function checkoutMethods(region, currency, amount) {
  const upi = region === 'IN' && currency === 'inr' && Number.isSafeInteger(amount)
    && amount >= 3036 && amount <= 10000000
  return upi ? ['card', 'upi'] : ['card']
}
