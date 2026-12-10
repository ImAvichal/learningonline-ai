// Legacy progress endpoint: verify the caller and preserve database RLS.
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (!['GET','POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const header = req.headers.authorization
  const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return res.status(401).json({ error: 'Authentication required' })
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: 'Bearer ' + token } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    })
    const { data: auth, error: authError } = await supabase.auth.getUser(token)
    if (authError || !auth?.user) return res.status(401).json({ error: 'Authentication required' })
    const userId = auth.user.id
    const requested = req.method === 'POST' ? req.body?.userId : req.query.userId
    if (requested !== undefined && requested !== userId) return res.status(403).json({ error: 'Access denied' })
    if (req.method === 'POST') {
      const { lessonId, moduleId, completed } = req.body || {}
      if (typeof lessonId !== 'string' || !lessonId || typeof moduleId !== 'string' || !moduleId || typeof completed !== 'boolean')
        return res.status(400).json({ error: 'Invalid progress fields' })
      const { error } = await supabase.from('course_progress').upsert(
        { user_id: userId, lesson_id: lessonId, module_id: moduleId, completed },
        { onConflict: 'user_id,lesson_id' }
      )
      if (error) return res.status(500).json({ error: 'Unable to save progress' })
      return res.status(200).json({ success: true })
    }
    const { data, error } = await supabase.from('course_progress')
      .select('lesson_id, module_id, completed').eq('user_id', userId).eq('completed', true)
    if (error) return res.status(500).json({ error: 'Unable to load progress' })
    return res.status(200).json({ progress: data })
  } catch {
    return res.status(500).json({ error: 'Unable to process progress request' })
  }
}
