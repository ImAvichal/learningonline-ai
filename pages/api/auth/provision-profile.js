import { createClient } from '@supabase/supabase-js'
import { createProvisionProfileHandler } from '../../../lib/profile-provision.mjs'

export default createProvisionProfileHandler({
  getClient: () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  },
})
