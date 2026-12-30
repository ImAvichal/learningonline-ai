// Server-only fulfillment helper shared by the authenticated success callback
// and signed Stripe webhook. No external calls, schema migrations or emails.
import { normaliseTier, tierRank, highestCompletedTier, COMPLETE_STATUSES, PRO_TIERS, JOURNEY_TIERS } from './entitlement-tiers.mjs'

export class CheckoutValidationError extends Error {
  constructor(message, status = 400) { super(message); this.status = status }
}
const PURCHASE_FIELDS = 'id,user_id,tier,payment_status'
const PROFILE_FIELDS = 'id,selected_tier,user_type,stripe_customer_id,journey_expires_at'
const refId = (ref) => typeof ref === 'string' ? ref : ref?.id || null

export function describeCheckout(session) {
  const userId = session?.metadata?.userId || session?.client_reference_id
  const tierId = normaliseTier(session?.metadata?.tierId)
  // New Professionals payments do not renew. Keep legacy subscription metadata intact.
  const interval = session?.mode === 'payment' && tierId === 'pro'
    ? 'one_time'
    : session?.metadata?.interval || 'monthly'
  const region = session?.metadata?.region || 'AU'
  if (!session?.id || !userId || !['journey', 'pro'].includes(tierId)) {
    throw new CheckoutValidationError('Checkout is missing required account or plan details.')
  }
  if (session.metadata?.userId && session.client_reference_id &&
      session.metadata.userId !== session.client_reference_id) {
    throw new CheckoutValidationError('Checkout account details do not match.')
  }
  if (session.status !== 'complete' || !['payment', 'subscription'].includes(session.mode)) {
    throw new CheckoutValidationError('Checkout is not complete.')
  }
  const amount = session.amount_total
  const currency = session.currency
  if (!Number.isSafeInteger(amount) || amount < 0 || typeof currency !== 'string' ||
      !/^[a-z]{3}$/i.test(currency)) {
    throw new CheckoutValidationError('Checkout total or currency is invalid.')
  }
  const legacySubscription = session.mode === 'subscription'
  const subscriptionId = refId(session.subscription)
  if (legacySubscription && !subscriptionId) {
    throw new CheckoutValidationError('Checkout subscription reference is missing.')
  }
  if (session.payment_status !== 'paid' &&
      !(session.payment_status === 'no_payment_required' && amount === 0)) {
    throw new CheckoutValidationError('Checkout payment is not complete.')
  }
  return { sessionId: session.id, userId, tierId, interval, region, amount, currency,
    customerId: refId(session.customer), subscriptionId }
}

function checked(result, operation) {
  if (result?.error) {
    // Never mask a storage error as successful payment confirmation.
    const error = new Error(operation + ' failed.')
    error.code = result.error.code
    throw error
  }
  if (!result) throw new Error(operation + ' returned no result.')
  return result.data
}

async function findPurchase(db, sessionId) {
  return checked(await db.from('purchases').select(PURCHASE_FIELDS)
    .eq('stripe_session_id', sessionId).maybeSingle(), 'Purchase lookup')
}
function validatePurchase(row, order) {
  if (!row || row.user_id !== order.userId || normaliseTier(row.tier) !== order.tierId)
    throw new CheckoutValidationError('Checkout purchase details do not match.', 409)
  return row
}
async function confirmExistingPurchase(db, row, order, values) {
  validatePurchase(row, order)
  if (COMPLETE_STATUSES.includes(row.payment_status)) return false
  // Legacy pre-created pending orders can be completed once after Stripe
  // confirmation; cancelled/refunded/failed orders are never resurrected.
  if (row.payment_status !== 'pending')
    throw new CheckoutValidationError('This purchase is not eligible for confirmation.', 409)
  const won = checked(await db.from('purchases').update(values)
    .eq('id', row.id).eq('payment_status', 'pending').select(PURCHASE_FIELDS)
    .maybeSingle(), 'Pending purchase confirmation')
  if (won) return true
  const current = validatePurchase(await findPurchase(db, order.sessionId), order)
  if (COMPLETE_STATUSES.includes(current.payment_status)) return false
  throw new CheckoutValidationError('This purchase is not eligible for confirmation.', 409)
}
async function recordCheckoutPurchase(db, order) {
  // These columns exist in the deployed purchases schema. Stripe customer ID
  // belongs on users_profile, NOT purchases; no lossy fallback insert.
  const values = {
    user_id: order.userId, tier: order.tierId, amount: order.amount,
    currency: order.currency, stripe_session_id: order.sessionId,
    stripe_subscription_id: order.subscriptionId, billing_interval: order.interval,
    region: order.region, payment_status: 'completed',
  }
  const existing = await findPurchase(db, order.sessionId)
  if (existing) return confirmExistingPurchase(db, existing, order, values)
  const result = await db.from('purchases').insert(values).select(PURCHASE_FIELDS).single()
  // A concurrent webhook/callback may win the deployed unique session index.
  if (result.error?.code === '23505') {
    const winner = await findPurchase(db, order.sessionId)
    if (!winner) throw new Error('Purchase insert conflicted without an existing session.')
    return confirmExistingPurchase(db, winner, order, values)
  }
  validatePurchase(checked(result, 'Purchase insert'), order)
  return true
}

function match(query, column, value) {
  return value == null ? query.is(column, null) : query.eq(column, value)
}

async function applyEntitlement(db, order) {
  // Compare-and-set selected tier/expiry/customer atomically in the UPDATE
  // predicate. If another event changes the profile, read again before
  // choosing the tier. Never blindly overwrite a higher entitlement.
  for (let attempt = 0; attempt < 4; attempt++) {
    const profile = checked(await db.from('users_profile').select(PROFILE_FIELDS)
      .eq('id', order.userId).maybeSingle(), 'Profile lookup')
    if (!profile) throw new Error('Profile is not yet available for checkout fulfillment.')
    const currentRank = tierRank(profile.selected_tier)
    if (profile.selected_tier && currentRank < 0)
      throw new Error('Profile has an unrecognized entitlement; manual review required.')
    if (currentRank > tierRank(order.tierId)) return normaliseTier(profile.selected_tier)

    // Recover an independently completed Pro purchase even if its profile
    // write previously failed. Never use Journey's customer ID to repair Pro.
    let targetTier = order.tierId
    if (targetTier === 'journey') {
      const higher = checked(await db.from('purchases').select('id')
        .eq('user_id', order.userId).in('tier', PRO_TIERS)
        .in('payment_status', COMPLETE_STATUSES).limit(1), 'Higher entitlement lookup')
      if (higher?.length) targetTier = 'pro'
    }
    const patch = {
      selected_tier: targetTier, user_type: targetTier,
      journey_expires_at: null, journey_reminder_sent_at: null,
    }
    // Never replace a valid customer reference when replaying an equal/older
    // tier, and never attach a lower tier's customer to a repaired higher tier.
    if (targetTier === order.tierId && order.customerId &&
        (!profile.stripe_customer_id || currentRank < tierRank(targetTier))) {
      patch.stripe_customer_id = order.customerId
    }
    if (profile.selected_tier === targetTier && profile.user_type === targetTier &&
        !profile.journey_expires_at && !patch.stripe_customer_id) return targetTier

    let update = db.from('users_profile').update(patch).eq('id', order.userId)
    for (const column of ['selected_tier', 'user_type', 'journey_expires_at', 'stripe_customer_id'])
      update = match(update, column, profile[column])
    const updated = checked(await update.select('id,selected_tier').maybeSingle(), 'Profile entitlement update')
    if (updated) {
      if (tierRank(updated.selected_tier) < tierRank(targetTier))
        throw new Error('Profile entitlement update did not persist.')
      return normaliseTier(updated.selected_tier)
    }
  }
  throw new Error('Profile changed concurrently; please retry verification.')
}

export async function fulfilCheckout(db, order) {
  const didCreateNew = await recordCheckoutPurchase(db, order)
  const activeTier = await applyEntitlement(db, order)
  return { didCreateNew, activeTier }
}

// Preserve a historical paid entitlement or a higher/independent order when
// an old Stripe subscription is cancelled. Only positively identified,
// zero-amount legacy trials are candidates for revocation.
export async function reconcileCancelledLegacySubscription(db, subscription) {
  const customerId = refId(subscription.customer)
  if (!customerId || !subscription.id) throw new Error('Subscription identity is missing.')
  const profile = checked(await db.from('users_profile').select('id,selected_tier,user_type,stripe_customer_id,journey_expires_at')
    .eq('stripe_customer_id', customerId).maybeSingle(), 'Legacy profile lookup')
  if (!profile) return false
  const rows = checked(await db.from('purchases').select('id,tier,amount,payment_status')
    .eq('user_id', profile.id).eq('stripe_subscription_id', subscription.id), 'Legacy purchase lookup')
  if (!rows?.length || rows.some(row => row.amount !== 0)) return false
  const eligible = rows.filter(row => COMPLETE_STATUSES.includes(row.payment_status) || row.payment_status === 'cancelled')
  const cancelledTier = highestCompletedTier(null, eligible.map(row => ({...row, payment_status:'completed'})))
  if (!cancelledTier) return false
  checked(await db.from('purchases').update({ payment_status: 'cancelled' })
    .eq('user_id', profile.id).eq('stripe_subscription_id', subscription.id)
    .eq('amount', 0).in('payment_status', COMPLETE_STATUSES), 'Legacy purchase cancellation')
  const surviving = checked(await db.from('purchases').select('tier').eq('user_id', profile.id)
    .in('payment_status', COMPLETE_STATUSES)
    .in('tier', [...JOURNEY_TIERS,...PRO_TIERS]).limit(1), 'Remaining entitlement lookup')
  if (surviving?.length || normaliseTier(profile.selected_tier) !== cancelledTier) return false
  let downgrade = db.from('users_profile').update({ selected_tier:'parents', user_type:'parents' })
    .eq('id', profile.id)
  for (const column of ['selected_tier','user_type','stripe_customer_id','journey_expires_at'])
    downgrade = match(downgrade, column, profile[column])
  return Boolean(checked(await downgrade.select('id').maybeSingle(), 'Legacy entitlement revocation'))
}
export async function reconcileActiveLegacySubscription(db, subscription) {
  if (subscription.status !== 'active') return false
  const customerId = refId(subscription.customer)
  if (!customerId) throw new Error('Subscription customer is missing.')
  const profile = checked(await db.from('users_profile').select('id,selected_tier')
    .eq('stripe_customer_id', customerId).maybeSingle(), 'Legacy profile lookup')
  if (!profile || profile.selected_tier) return false
  // Probe each tier family separately to avoid default row-limit truncation.
  const [pro, journey] = await Promise.all([PRO_TIERS,JOURNEY_TIERS].map(tiers =>
    db.from('purchases').select('tier,payment_status').eq('user_id', profile.id)
      .in('payment_status', COMPLETE_STATUSES).in('tier', tiers).limit(1)))
  const highest = highestCompletedTier(null, [
    ...checked(pro, 'Legacy Pro lookup'), ...checked(journey, 'Legacy Journey lookup'),
  ])
  if (!highest) return false
  return Boolean(checked(await db.from('users_profile')
    .update({selected_tier:highest,user_type:highest})
    .eq('id', profile.id).eq('stripe_customer_id', customerId).is('selected_tier', null)
    .select('id').maybeSingle(), 'Legacy entitlement reactivation'))
}
