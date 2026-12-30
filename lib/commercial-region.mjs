// One server-owned geography rule for display and payment. Only the
// platform-supplied Vercel country header is trusted. Unknown countries retain
// the historical AU default; an arbitrary browser region never sets billing.
const SUPPORTED = new Set(['AU','US','IN','PH'])
export function billingRegion(headers = {}) {
  const raw = headers['x-vercel-ip-country']
  const country = typeof raw === 'string' ? raw.trim().toUpperCase() : 'AU'
  return { country, region: SUPPORTED.has(country) ? country : 'AU' }
}

// Prices are in minor units. Keep cards available after a legacy upgrade credit
// and limit UPI to our Stripe account's one-time INR transaction range.
export function checkoutMethods(region, currency, amount) {
  const upi = region === 'IN' && currency === 'inr' && Number.isSafeInteger(amount)
    && amount >= 3036 && amount <= 10000000
  return upi ? ['card', 'upi'] : ['card']
}
