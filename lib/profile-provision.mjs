// Server-only profile provisioning. The caller MUST supply an identity
// returned by server-side Supabase auth.getUser, never a client body/JWT decode.
export const PROFILE_FIELDS = 'id,email,full_name,user_type,selected_tier,stripe_customer_id,created_at,is_admin,journey_expires_at,journey_reminder_sent_at'
const TRIAL_MS = 30 * 24 * 60 * 60 * 1000

export class ProvisionProfileError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

function checked(result, step) {
  if (!result || result.error) {
    const error = new Error(step + ' failed.')
    error.code = result?.error?.code
    throw error
  }
  return result.data
}

async function ownProfile(db, userId) {
  const row = checked(await db.from('users_profile').select(PROFILE_FIELDS)
    .eq('id', userId).maybeSingle(), 'Profile lookup')
  if (row && row.id !== userId) throw new Error('Profile identity mismatch.')
  return row
}

function displayName(user) {
  // This is a display-only value, never used to decide access or identity.
  for (const name of [user.user_metadata?.full_name, user.user_metadata?.name,
    user.user_metadata?.given_name, user.email?.split('@')[0], 'Learner']) {
    if (typeof name === 'string' && name.trim()) return name.trim().slice(0, 200)
  }
  return 'Learner'
}

export async function provisionLearnerProfile(db, verifiedUser, now = Date.now()) {
  const userId = verifiedUser?.id
  if (typeof userId !== 'string' || !userId) throw new ProvisionProfileError(401, 'Please sign in again.')
  // Never overwrite, relink, re-date or upgrade an existing profile.
  const existing = await ownProfile(db, userId)
  if (existing) return { profile: existing, created: false }

  const email = verifiedUser.email
  if (typeof email !== 'string' || !email.trim() || !email.includes('@'))
    throw new ProvisionProfileError(409, 'Account profile needs support review.')
  // Anchor the advertised 30-day complimentary window to the account's
  // authoritative creation timestamp. A retry or a long-delayed first
  // profile provision cannot reset/extend the trial.
  const createdAt = Date.parse(verifiedUser.created_at)
  if (!Number.isFinite(createdAt) || createdAt > now + 5 * 60 * 1000)
    throw new ProvisionProfileError(409, 'Account profile needs support review.')
  const expiresAt = createdAt + TRIAL_MS
  const tier = now < expiresAt ? 'journey' : 'parents'
  const fields = {
    id: userId, email, full_name: displayName(verifiedUser),
    user_type: tier, selected_tier: tier, is_admin: false,
    stripe_customer_id: null, journey_expires_at: new Date(expiresAt).toISOString(),
    journey_reminder_sent_at: null,
  }

  // Insert-only. Both the existing ID and unique email constraints protect
  // against concurrent provisioning and collisions. Never search for or
  // mutate any other account by email, and never use upsert.
  const result = await db.from('users_profile').insert(fields).select(PROFILE_FIELDS).single()
  if (result.error?.code === '23505') {
    const winner = await ownProfile(db, userId)
    if (winner) return { profile: winner, created: false }
    throw new ProvisionProfileError(409, 'Account profile needs support review.')
  }
  const profile = checked(result, 'Profile insertion')
  if (!profile || profile.id !== userId) throw new Error('Profile insertion was not confirmed.')
  return { profile, created: true }
}

// Injectable only for local/mock verification; production getClient creates
// the server-owned role, and auth.getUser checks the presented access token.
export function createProvisionProfileHandler({ getClient, now = () => Date.now(), log = console }) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({error:'Method not allowed.'})
    }
    const authHeader = req.headers?.authorization
    const match = typeof authHeader === 'string' ? /^Bearer ([^\s]+)$/i.exec(authHeader) : null
    if (!match) return res.status(401).json({error:'Please sign in again.'})
    try {
      const db = await getClient()
      if (!db) return res.status(503).json({error:'Account setup is temporarily unavailable.'})
      const identity = await db.auth.getUser(match[1])
      if (identity?.error || !identity?.data?.user)
        return res.status(401).json({error:'Please sign in again.'})
      // Request body is intentionally never read. The API chooses role, tier,
      // account ID, email and expiry solely from verified identity/rules.
      const {profile, created} = await provisionLearnerProfile(db, identity.data.user, now())
      return res.status(created ? 201 : 200).json({profile})
    } catch (err) {
      if (err instanceof ProvisionProfileError) return res.status(err.status).json({error:err.message})
      log?.error?.('[profile-provision] storage/provider failure', err?.code || err?.name)
      return res.status(500).json({error:'Account profile could not be set up. Please retry or contact support.'})
    }
  }
}
