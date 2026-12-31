// pages/api/verify-checkout.js
//
// PURPOSE: Defensive backup for entitlement creation.
//
// The Stripe webhook is the PRIMARY mechanism that grants entitlements.
// But webhooks can be:
//   - Delayed (especially in cold-start serverless environments)
//   - Missed (if signature verification fails or function crashes)
//   - Misconfigured (if the user hasn't set up the webhook endpoint)
//
// This endpoint is called from the /success page and:
//   1. Verifies the Stripe session is genuinely paid (server-to-server)
//   2. Idempotently creates the entitlement if not already created
//   3. Returns the tier info so the success page can show confirmation
//
// Fulfillment is shared with the signed webhook. The existing unique Stripe
// session constraint and conditional profile updates protect retries.

import Stripe from 'stripe'
import { regionalBillingReview } from '../../lib/commercial-region.mjs'
import { createClient } from '@supabase/supabase-js'
import { sendPurchaseConfirmation } from '../../lib/emails'

import { CheckoutValidationError, describeCheckout, fulfilCheckout } from '../../lib/checkout-entitlements.mjs'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { session_id } = req.body || {}
  if (typeof session_id !== 'string' || !session_id) return res.status(400).json({ error: 'Missing session_id' })

  const authHeader = req.headers.authorization || ''
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!accessToken) return res.status(401).json({ error: 'Please sign in to verify this checkout.' })

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    )
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken)
    if (authError || !authData?.user) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })

    // Step 1: Retrieve the session from Stripe (server-to-server, can't be spoofed)
    const session = await stripe.checkout.sessions.retrieve(session_id)

    // Both the server-retrieved session and the signed webhook use the same
    // settlement/metadata checks and idempotent fulfillment.
    const order = describeCheckout(session)
    const { userId, tierId, interval } = order
    if (userId !== authData.user.id) {
      return res.status(403).json({ error: 'This checkout belongs to a different account.' })
    }
    const { didCreateNew } = await fulfilCheckout(supabase, order)
    if (didCreateNew) {
      const review = regionalBillingReview(session)
      if (review) {
        console.warn('[regional-billing-review]', session.id, review)
        try { await stripe.checkout.sessions.update(session.id, {metadata:{regionalBillingReview:review}}) }
        catch { console.warn('[regional-billing-review] Could not tag session', session.id) }
      }
    }

    // ── Send confirmation email as fallback (only if we created entitlement here) ──
    // If webhook fired first, it sent the email; we skip to avoid duplicates.
    if (didCreateNew) {
      try {
        const { data: profileArr } = await supabase
          .from('users_profile').select('email, full_name').eq('id', userId).limit(1)
        const recipient = profileArr?.[0]
        if (recipient?.email) {
          await sendPurchaseConfirmation({
            to: recipient.email,
            name: recipient.full_name,
            tier: tierId,
            interval,
            amount: session.amount_total,
            currency: session.currency,
            region: session.metadata?.region || 'AU',
          })
        }
      } catch (err) {
        console.error('[verify-checkout] Confirmation email error (non-fatal):', err.message)
      }
    }

    return res.status(200).json({
      success: true,
      tierId,
      interval,
      amount: session.amount_total,
      currency: session.currency,
    })
  } catch (err) {
    if (err instanceof CheckoutValidationError) {
      return res.status(err.status).json({ error: err.message })
    }
    console.error('[verify-checkout] Verification storage/provider error:', err.code || err.name)
    return res.status(500).json({ error: 'Payment verification could not finish. Please retry or contact support.' })
  }
}
