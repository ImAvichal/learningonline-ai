// pages/api/create-checkout-session.js
// One-time Professionals purchases. All new buyers see one paid offering;
// legacy Journey credit is calculated server-side.
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { REGIONAL_PRICING } from '../../data/tiers'
import { resolveBillingQuote, checkoutMethods } from '../../lib/commercial-region.mjs'

const LIVE_PROFESSIONALS_PRICE = 'price_1UrqgaLNOADyj0qsCiebRCog'
const PROFESSIONALS_NAME = 'LeO AI — Professionals'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(503).json({ error: 'Payments are temporarily unavailable.' })
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ error: 'Account service is temporarily unavailable.' })
  }

  const tierAliasMap = { individual: 'pro', smb: 'pro', enterprise: 'pro', journey: 'pro' }
  const { tierId: rawTierId, name, promoCode } = req.body || {}
  const tierId = tierAliasMap[rawTierId] || rawTierId
  if (tierId !== 'pro') {
    return res.status(400).json({ error: `Invalid plan: ${tierId}` })
  }

  const authHeader = req.headers.authorization || ''
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!accessToken) return res.status(401).json({ error: 'Please sign in before checkout.' })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  )
  const { data: authData, error: authError } = await supabase.auth.getUser(accessToken)
  if (authError || !authData?.user) {
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })
  }
  const userId = authData.user.id
  const email = authData.user.email

  const quote = resolveBillingQuote(req.headers, req.body || {})
  if (quote.error) return res.status(409).json({ error: quote.error })
  const { region: safeRegion } = quote
  const config = REGIONAL_PRICING[safeRegion]
  const currency = config.currency.toLowerCase()
  // The server sets currency and amount from the fixed price catalogue.
  // Require the displayed quote to match, even when a VPN changes mid-flow.
  const displayed = req.body?.displayedCurrency
  if (displayed !== config.currency || (req.body?.displayedRegion !== undefined && req.body.displayedRegion !== safeRegion)) {
    return res.status(409).json({ error: 'Your billing currency has changed. Refresh checkout to review the local price before paying.' })
  }
  const listAmount = Math.round(config.plans.pro.oneTime.amount * 100)

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.learningonline.ai'

  const baseParams = {
    mode: 'payment',
    currency,
    customer_creation: 'always',
    billing_address_collection: 'required',
    invoice_creation: { enabled: true },
    customer_email: email,
    client_reference_id: userId,
    allow_promotion_codes: true,
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
    success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/checkout?tier=pro&cancelled=true`,
  }
  if (promoCode && promoCode.startsWith('promo_')) {
    delete baseParams.allow_promotion_codes
    baseParams.discounts = [{ promotion_code: promoCode }]
  }

  const inlineLineItem = (amount, label = PROFESSIONALS_NAME) => ({
    price_data: {
      currency,
      product_data: { name: label },
      unit_amount: amount,
      tax_behavior: 'inclusive',
    },
    quantity: 1,
  })

  try {
    const { data: profile, error: profileError } = await supabase.from('users_profile')
      .select('selected_tier, user_type').eq('id', userId).maybeSingle()
    if (profileError) throw profileError
    if (!profile) return res.status(409).json({error:'Account setup is incomplete. Please refresh and try again.'})
    if (['pro','enterprise'].includes(profile.selected_tier)) {
      return res.status(200).json({ url: `${appUrl}/dashboard` })
    }
    let amountToCharge = listAmount
    let purchaseType = 'fresh'
    let productLabel = PROFESSIONALS_NAME

    // A Pro buyer receives credit only for a completed, paid Journey purchase
    // in the same currency. This avoids cross-currency arithmetic errors.
    if (tierId === 'pro') {
      const { data: journeyPurchases, error: purchaseQueryError } = await supabase
        .from('purchases')
        .select('amount, currency')
        .eq('user_id', userId)
        .eq('tier', 'journey')
        .eq('payment_status', 'completed')
        .gt('amount', 0)
        .order('created_at', { ascending: false })
        .limit(1)
      if (purchaseQueryError) throw purchaseQueryError

      const lastJourneyPurchase = journeyPurchases?.[0] || null
      const sameCurrency = lastJourneyPurchase?.currency?.toLowerCase() === currency
      if (sameCurrency) {
        amountToCharge = Math.max(listAmount - lastJourneyPurchase.amount, 0)
        purchaseType = 'upgrade'
        productLabel = 'LeO AI — Professionals (upgrade from Journey)'
      } else if (lastJourneyPurchase) {
        console.warn('[Stripe] Journey purchase currency differs from current checkout; no upgrade credit applied.')
      }

      if (amountToCharge <= 0) {
        const { error: entitlementError } = await supabase
          .from('users_profile')
          .update({
            selected_tier: 'pro',
            user_type: 'pro',
            journey_expires_at: null,
            journey_reminder_sent_at: null,
          })
          .eq('id', userId)
        if (entitlementError) throw entitlementError

        const { error: recordError } = await supabase.from('purchases').insert({
          user_id: userId,
          tier: 'pro',
          amount: 0,
          currency,
          payment_status: 'completed',
          region: safeRegion,
        })
        if (recordError) throw recordError
        return res.status(200).json({ url: `${appUrl}/dashboard?upgrade=complete` })
      }
    }

    // Live fresh purchases use the exact verified multi-currency Stripe Price.
    // Legacy partial credits use inline amounts; non-live test keys use a test
    // price only, never the live catalogue ID.
    const liveMode = /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY)
    const testMode = /^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY)
    if (!liveMode && !testMode) throw new Error('Stripe environment is not recognised.')
    const lineItem = liveMode && purchaseType === 'fresh'
      ? { price: LIVE_PROFESSIONALS_PRICE, quantity: 1 }
      : inlineLineItem(amountToCharge, productLabel)
    const session = await stripe.checkout.sessions.create({
      ...baseParams,
      // Explicit allowlist for the pinned Stripe SDK. Never accept methods from the browser.
      payment_method_types: checkoutMethods(safeRegion, currency, amountToCharge),
      line_items: [lineItem],
      metadata: {
        userId,
        tierId,
        region: safeRegion,
        billingChoice: quote.choice,
        billingSource: quote.source,
        detectedCountry: quote.country || 'unknown',
        name: name || '',
        purchaseType,
        interval: 'one_time',
      },
    })

    return res.status(200).json({ url: session.url })
  } catch (err) {
    console.error('[Stripe] checkout creation failed:', err)
    return res.status(500).json({ error: 'We could not start checkout. Please try again.' })
  }
}
