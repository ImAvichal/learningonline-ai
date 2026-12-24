// pages/auth/callback.js
// Handles Supabase OAuth redirect (Google etc.)
// Supabase redirects here after Google consent with ?code=...
// We exchange the code for a session, confirm the durable profile,
// check entitlement, then redirect appropriately.

import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase, useAuth } from '../../lib/auth'
import { ensureLearnerProfile } from '../../lib/profile-provision-client.mjs'
import { highestCompletedTier, COMPLETE_STATUSES, PRO_TIERS, JOURNEY_TIERS } from '../../lib/entitlement-tiers.mjs'
import { Spinner, Logo } from '../../components/ui'

export default function AuthCallback() {
  const router = useRouter()
  const [status, setStatus] = useState('Completing sign-in...')
  const [setupFailed, setSetupFailed] = useState(false)
  const { refreshUser } = useAuth()

  useEffect(() => {
    handleCallback()
  }, [])

  const handleCallback = async () => {
    setSetupFailed(false)
    try {
      // Exchange the code in the URL for a session
      // Supabase JS v2 does this automatically via detectSessionInUrl
      // But we explicitly call getSession to ensure it's complete
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()

      if (sessionError || !session) {
        // Try exchanging code manually (PKCE flow)
        const code = new URLSearchParams(window.location.search).get('code')
        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code)
          if (error || !data.session) {
            setStatus('Sign-in failed. Redirecting...')
            setTimeout(() => router.push('/login?error=oauth_failed'), 1500)
            return
          }
        } else {
          setStatus('No session found. Redirecting...')
          setTimeout(() => router.push('/login'), 1500)
          return
        }
      }

      // Re-fetch session after potential code exchange
      const { data: { session: activeSession } } = await supabase.auth.getSession()
      if (!activeSession) {
        router.push('/login')
        return
      }

      const authUser = activeSession.user
      setStatus('Setting up your account...')

      // Use exactly the same trusted, insert-once route as email signup.
      // Existing and conflicting account profiles are never overwritten.
      let profile
      try {
        const existing = await supabase.from('users_profile').select('*')
          .eq('id', authUser.id).maybeSingle()
        profile = !existing.error && existing.data?.id === authUser.id
          ? existing.data : await ensureLearnerProfile(activeSession, authUser.id)
        await refreshUser()
      } catch (setupError) {
        setStatus(setupError.message)
        setSetupFailed(true)
        return
      }

      setStatus('Checking your access...')
      const [pro, journey] = await Promise.all([PRO_TIERS, JOURNEY_TIERS].map(tiers =>
        supabase.from('purchases').select('tier,payment_status').eq('user_id', authUser.id)
          .in('tier', tiers).in('payment_status', COMPLETE_STATUSES).limit(1)
      ))
      const purchased = [
        ...(!pro.error ? pro.data || [] : []),
        ...(!journey.error ? journey.data || [] : []),
      ]
      const activeTier = highestCompletedTier(profile.selected_tier, purchased)

      // ── Redirect based on entitlement and intended destination ──────────
      // PRIMARY: Read 'next' from URL (passed through OAuth flow, survives browser security wipes)
      // FALLBACK: localStorage (set as secondary backup before OAuth)
      let intendedRedirect = null
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search)
        intendedRedirect = urlParams.get('next')
        if (!intendedRedirect) {
          intendedRedirect = localStorage.getItem('postAuthRedirect')
        }
        try { localStorage.removeItem('postAuthRedirect') } catch {}
      }

      if (typeof intendedRedirect !== 'string' || !/^\/(?![\/\\])/.test(intendedRedirect) || intendedRedirect.includes('\\')) intendedRedirect = null
      if (activeTier) {
        // Trial, free or paid access is confirmed from persisted data.
        // The intended destination is preserved; checkout performs its own
        // ownership check. No client entitlement write is needed.
        setStatus('Access confirmed. Loading dashboard...')
        router.push(intendedRedirect || '/dashboard')
      } else {
        // User is not paid — honour intended destination (checkout or parents)
        if (intendedRedirect) {
          setStatus('Loading your selected plan...')
          router.push(intendedRedirect)
        } else {
          setStatus('Signed in. Redirecting...')
          router.push('/preview')
        }
      }
    } catch (err) {
      console.error('Auth callback error:', err)
      setStatus('Something went wrong. Redirecting...')
      setTimeout(() => router.push('/login'), 1500)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center max-w-sm mx-auto px-6">
        <div className="mb-8"><Logo /></div>
        {!setupFailed && <div className="flex justify-center mb-5"><Spinner size="lg" /></div>}
        <p className="text-muted text-sm" role="status">{status}</p>
        {setupFailed && <div className="mt-4 flex flex-col gap-3">
          <button onClick={handleCallback} className="rounded-lg px-4 py-2 bg-blue-bright text-white">Retry account setup</button>
          <a href="/contact" className="text-blue-bright underline">Contact support</a>
        </div>}
      </div>
    </div>
  )
}
