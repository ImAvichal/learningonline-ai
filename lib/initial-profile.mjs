// This function is used only by the authenticated server profile endpoint.
export function initialProfile(authUser, now = Date.now()) {
  const created = Date.parse(authUser.created_at || '')
  const start = Number.isFinite(created) ? Math.min(created, now) : now
  const expires = start + 30 * 24 * 60 * 60 * 1000
  const trialActive = expires > now
  return {
    id: authUser.id,
    email: authUser.email,
    full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name ||
      authUser.user_metadata?.given_name || authUser.email.split('@')[0],
    user_type: trialActive ? 'journey' : 'free',
    selected_tier: trialActive ? 'journey' : 'free',
    journey_expires_at: trialActive ? new Date(expires).toISOString() : null,
    journey_reminder_sent_at: null,
  }
}
