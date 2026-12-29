import { createClient } from '@supabase/supabase-js'
import { initialProfile } from '../../lib/initial-profile.mjs'

// A new learner's profile is provisioned server-side. Existing access
// cannot be changed by this endpoint, and client-supplied tiers are ignored.
export default async function handler(req,res) {
  if (req.method !== 'POST') return res.status(405).end()
  const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null
  if (!token) return res.status(401).json({error:'Sign in to continue.'})
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return res.status(503).json({error:'Account setup is temporarily unavailable.'})
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}})
  try {
    const {data,error} = await db.auth.getUser(token)
    if (error || !data?.user) return res.status(401).json({error:'Please sign in again.'})
    const account = data.user
    if (!account.email) return res.status(422).json({error:'An email address is required to set up your account.'})
    const existing = await db.from('users_profile').select('id').eq('id',account.id).maybeSingle()
    if (existing.error) throw existing.error
    if (existing.data) return res.status(200).json({ok:true})
    const created = await db.from('users_profile').insert(initialProfile(account))
    if (!created.error) return res.status(201).json({ok:true})
    if (created.error.code === '23505') {
      const recheck = await db.from('users_profile').select('id').eq('id',account.id).maybeSingle()
      if (recheck.data && !recheck.error) return res.status(200).json({ok:true})
      return res.status(409).json({error:'We could not link your account automatically. Please contact support.'})
    }
    throw created.error
  } catch(error) {
    console.error('[ensure-profile] profile setup failed',error?.code || 'unknown')
    return res.status(500).json({error:'Account setup failed. Please refresh and try again.'})
  }
}
