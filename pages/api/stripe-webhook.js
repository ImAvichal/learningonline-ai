// pages/api/stripe-webhook.js
//
// Stripe webhook handler. Listens for:
//   - checkout.session.completed     → create entitlement
//   - customer.subscription.deleted  → revoke entitlement
//   - customer.subscription.updated  → update tier (e.g. upgrade Journey→Pro)
//   - invoice.payment_failed         → mark as payment_failed (don't revoke immediately)
//
// IDEMPOTENCY: Each event checks if it's already been processed before mutating data.
// This means Stripe can safely retry events without creating duplicates.

import Stripe from 'stripe'
import { regionalBillingReview } from '../../lib/commercial-region.mjs'
import { createClient } from '@supabase/supabase-js'
import { sendPurchaseConfirmation, sendPaymentFailedEmail } from '../../lib/emails'

import { describeCheckout, fulfilCheckout, reconcileCancelledLegacySubscription, reconcileActiveLegacySubscription } from '../../lib/checkout-entitlements.mjs'
import { COMPLETE_STATUSES } from '../../lib/entitlement-tiers.mjs'

export const config = { api: { bodyParser: false } }

const getRawBody = (req) => new Promise((resolve, reject) => {
  const chunks = []
  req.on('data', c => chunks.push(c))
  req.on('end',  () => resolve(Buffer.concat(chunks)))
  req.on('error', reject)
})

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  )

  const rawBody = await getRawBody(req)
  let event
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      req.headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    console.error('[webhook] Signature verification failed:', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  console.log(`[webhook] Received: ${event.type}`)

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await handleCheckoutCompleted(event.data.object, supabase, stripe)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object, supabase)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object, supabase)
        break

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object, supabase, stripe)
        break

      default:
        console.log(`[webhook] Unhandled event type: ${event.type}`)
    }
  } catch (err) {
    console.error(`[webhook] Error handling ${event.type}:`, err)
    // Return 500 so Stripe retries — but only for genuine errors
    return res.status(500).json({ error: 'Handler failed' })
  }

  return res.status(200).json({ received: true })
}

// ─── checkout.session.completed ──────────────────────────────────────────────
async function handleCheckoutCompleted(session, supabase, stripe) {
  // Some payment methods can complete Checkout before funds settle.
  // Leave the order unfulfilled until Stripe confirms the payment.
  if (session.payment_status === 'unpaid') {
    console.log('[webhook] Checkout payment still pending; waiting for confirmation.')
    return
  }
  const order = describeCheckout(session)
  const { userId, tierId, interval, region } = order
  const { didCreateNew } = await fulfilCheckout(supabase, order)
  if (didCreateNew) {
    const review = regionalBillingReview(session)
    if (review) {
      console.warn('[regional-billing-review]', session.id, review)
      try { await stripe.checkout.sessions.update(session.id, {metadata:{regionalBillingReview:review}}) }
      catch { console.warn('[regional-billing-review] Could not tag session', session.id) }
    }
  }
  if (!didCreateNew) {
    console.log('[webhook] Checkout already recorded; entitlement reconciled.')
    return
  }
  console.log('[webhook] Checkout recorded and entitlement reconciled.')

  // Legacy subscription cleanup must not silently cancel a customer's
  // existing billing agreement. Flag the previous Journey subscription for
  // operator review; this retains current behavior (the old cancellation
  // path lacked a valid Stripe client and never reliably completed).
  if (tierId === 'pro') {
    const { data: oldPurchases, error: oldError } = await supabase.from('purchases')
      .select('stripe_subscription_id')
      .eq('user_id', userId).in('tier', ['journey', 'individual', 'smb'])
      .in('payment_status', COMPLETE_STATUSES).not('stripe_subscription_id', 'is', null)
    if (oldError) console.warn('[webhook] Legacy subscription review lookup failed.')
    else if (oldPurchases?.some(p => p.stripe_subscription_id !== order.subscriptionId))
      console.warn('[webhook] Legacy Journey subscription may require billing review after Pro upgrade.')
  }

  // ── Send branded confirmation email (gracefully no-ops if RESEND_API_KEY missing) ──
  // We fetch profile here for the email — defensive in case earlier read failed.
  try {
    const { data: profile } = await supabase
      .from('users_profile')
      .select('email, full_name')
      .eq('id', userId)
      .limit(1)
    const recipient = profile?.[0]
    if (recipient?.email) {
      await sendPurchaseConfirmation({
        to: recipient.email,
        name: recipient.full_name,
        tier: tierId,
        interval,
        amount: session.amount_total,
        currency: session.currency,
        region,
      })
    } else {
      console.warn('[webhook] No profile email found for confirmation send')
    }
  } catch (err) {
    // Email failure must NEVER fail the webhook — log and continue.
    console.error('[webhook] Confirmation email error (non-fatal):', err.message)
  }
}

// ─── customer.subscription.deleted ───────────────────────────────────────────
async function handleSubscriptionDeleted(subscription, supabase) {
  const revoked = await reconcileCancelledLegacySubscription(supabase, subscription)
  if (revoked) console.log('[webhook] Identified legacy trial cancellation; reverted to Parents.')
  else console.log('[webhook] Legacy cancellation does not revoke a verified current entitlement.')
}

// ─── customer.subscription.updated ───────────────────────────────────────────
async function handleSubscriptionUpdated(subscription, supabase) {
  const restored = await reconcileActiveLegacySubscription(supabase, subscription)
  if (restored) console.log('[webhook] Verified legacy entitlement restored.')
}

// ─── invoice.payment_failed ──────────────────────────────────────────────────
// Neither tier uses subscriptions as of v2.3 (both charge immediately via
// mode: 'payment', which doesn't generate Invoice objects at all — a failed
// card is handled synchronously on Stripe's own checkout page, never reaches
// this webhook). Kept as harmless defensive handling in case a future
// subscription-based product is added.
async function handlePaymentFailed(invoice, supabase, stripe) {
  console.warn(`[webhook] Payment failed for customer ${invoice.customer}, invoice ${invoice.id}`)
  try {
    const { data: profile } = await supabase
      .from('users_profile')
      .select('id, email, full_name')
      .eq('stripe_customer_id', invoice.customer)
      .maybeSingle()
    if (profile?.email) {
      await sendPaymentFailedEmail({ to: profile.email, name: profile.full_name, amount: invoice.amount_due, currency: invoice.currency })
    }
  } catch (err) {
    console.error('[webhook] Payment-failed email error (non-fatal):', err.message)
  }
}

