// lib/gtm.js
//
// Lightweight helper for pushing events into the GTM dataLayer.
// The GTM container itself is installed in pages/_document.js.
//
// These events follow Google's recommended GA4 ecommerce event schema
// (sign_up, begin_checkout, purchase) so that GA4 and Google Ads recognise
// them natively when you map them to tags inside the GTM dashboard.
//
// IMPORTANT — consent:
// These pushes are safe to call regardless of consent state. They only write
// to the in-page dataLayer array. Whether a TAG actually fires (and sets
// cookies / sends data to Google) is controlled inside GTM by your triggers
// and, once configured, Google Consent Mode. Pushing to dataLayer does not
// itself set any cookie.

export function pushEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: eventName, ...params })
}

// ── Convenience wrappers for the key funnel events ──

// Fires when a user successfully creates an account.
export function trackSignUp({ method = 'email', tier } = {}) {
  pushEvent('sign_up', { method, ...(tier ? { tier } : {}) })
  if (method === 'email') trackFunnelStep('signup_completed', 'email')
}

// Fires when a user lands on checkout with a tier selected.
export function trackBeginCheckout({ tier, interval, value, currency = 'AUD' } = {}) {
  trackFunnelStep('checkout_started', tier)
  pushEvent('begin_checkout', {
    currency,
    value,
    items: [{ item_id: `${tier}_${interval}`, item_name: tier, item_category: interval }],
  })
}

// Fires on the success page after a completed payment.
// `transactionId` should be the Stripe session/subscription id for dedup.
export function trackPurchase({ transactionId, tier, interval, value, currency = 'AUD', isUpgrade = false } = {}) {
  if (transactionId) trackFunnelStep('purchase_verified', tier)
  pushEvent('purchase', {
    transaction_id: transactionId,
    currency,
    value,
    ...(isUpgrade ? { upgrade: true } : {}),
    items: [{ item_id: `${tier}_${interval}`, item_name: tier, item_category: interval }],
  })
}

// Consent-gated, GA4-only funnel events. They complement the existing GTM
// ecommerce events (rather than emitting another sign_up or purchase).
// No account IDs, email addresses, assessment answers, scores, form text,
// or raw URLs are collected as event properties. Only fixed enum values.
const FUNNEL_STEPS = new Set(['assessment_started', 'assessment_completed', 'signup_completed', 'learning_started', 'checkout_started', 'purchase_verified'])
const FUNNEL_SOURCES = new Set(['ai_readiness', 'career_risk', 'career_intelligence', 'business_intelligence', 'email', 'parents', 'journey', 'pro'])
const funnelSeen = new Set()
const GA_ID = 'G-B3E8TW3LN2'

export function trackFunnelStep(step, source) {
  if (typeof window === 'undefined' || !FUNNEL_STEPS.has(step) || !FUNNEL_SOURCES.has(source)) return false
  try {
    const consent = JSON.parse(window.localStorage.getItem('leo_consent') || 'null')
    if (consent?.analytics !== true || typeof window.gtag !== 'function') return false
    const key = 'leo_funnel_v1:' + step + ':' + source
    if (funnelSeen.has(key)) return false
    try { if (window.sessionStorage.getItem(key)) return false } catch {}
    const location = window.location.origin + window.location.pathname
    // Do not send raw query strings (e.g. Stripe Checkout session references).
    window.gtag('event', 'leo_funnel_step', {
      funnel_step: step,
      funnel_source: source,
      send_to: GA_ID,
      page_location: location,
      page_referrer: '',
    })
    funnelSeen.add(key)
    try { window.sessionStorage.setItem(key, '1') } catch {}
    return true
  } catch {
    // Tracking must never interrupt learning, checkout or registration.
    return false
  }
}
