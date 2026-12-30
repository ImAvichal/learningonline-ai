// Shared client-safe tier ordering. Purchase status is checked at the source;
// only recognized, completed/paid purchase tiers can increase access.
const TIER_ALIASES = Object.freeze({
  free: 'parents', parents: 'parents', individual: 'journey',
  smb: 'journey', journey: 'journey', enterprise: 'pro', pro: 'pro',
})
const TIER_RANK = Object.freeze({ parents: 0, journey: 1, pro: 2 })
export const COMPLETE_STATUSES = ['completed', 'paid', 'complete']
export const PRO_TIERS = ['pro', 'enterprise']
export const JOURNEY_TIERS = ['journey', 'individual', 'smb']
export function normaliseTier(tier) {
  return typeof tier === 'string' && Object.prototype.hasOwnProperty.call(TIER_ALIASES, tier)
    ? TIER_ALIASES[tier] : null
}
export function tierRank(tier) {
  return TIER_RANK[normaliseTier(tier)] ?? -1
}
export function highestCompletedTier(profileTier, purchases = []) {
  // Preserve the recorded profile if reconciliation is incomplete, including
  // legacy accounts with no corresponding historical purchase row.
  let best = normaliseTier(profileTier) || profileTier || null
  for (const row of purchases) {
    if (!row || !COMPLETE_STATUSES.includes(row.payment_status)) continue
    const tier = normaliseTier(row.tier)
    if (tier && tierRank(tier) > tierRank(best)) best = tier
  }
  return best
}
