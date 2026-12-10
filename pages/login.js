// pages/login.js
import Head from 'next/head'
import Footer from '../components/Footer'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../lib/auth'
import { useTranslation } from '../lib/i18n'
import { Input, Spinner } from '../components/ui'


const MESSAGES = [
  { line1: 'AI is changing rapidly.', line2: 'The people who learn calmly will lead confidently.' },
  { line1: 'Small practical AI skills today', line2: 'become major operational advantages tomorrow.' },
  { line1: 'AI awareness is no longer optional —', line2: 'but it does not need to feel overwhelming.' },
  { line1: 'From prompts to orchestration —', line2: 'build practical confidence step by step.' },
  { line1: 'Understanding AI is becoming', line2: 'as important as understanding the internet once was.' },
  { line1: 'The future belongs to people who can', line2: 'work alongside intelligent systems responsibly.' },
  { line1: 'AI is not just about technology.', line2: 'It is about judgement, workflows, leadership, and trust.' },
  { line1: 'Your AI journey does not need hype.', line2: 'It needs clarity.' },
]

function LoginHero() {
  const [idx, setIdx] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setIdx(i => (i + 1) % MESSAGES.length)
        setFade(true)
      }, 600)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  const msg = MESSAGES[idx]

  return (
    <div className="hidden lg:flex flex-col justify-between w-1/2 bg-navy-mid border-r border-white/5 p-12">
      <Link href="/" className="font-display font-black text-xl">
        LeO <span className="text-blue">AI</span>
      </Link>
      <div className="max-w-md">
        <div className={`transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}>
          <p className="font-display font-bold text-2xl leading-snug text-gray-900 dark:text-white/90 mb-2">{msg.line1}</p>
          <p className="font-display text-lg leading-relaxed text-gray-600 dark:text-white/50">{msg.line2}</p>
        </div>
        <div className="flex gap-1.5 mt-8">
          {MESSAGES.map((_, i) => (
            <div key={i} className={`h-0.5 rounded-full transition-all duration-300 ${i === idx ? 'w-6 bg-blue' : 'w-2 bg-white/10'}`} />
          ))}
        </div>
      </div>
      <p className="text-xs text-gray-400 dark:text-white/20">learningonline.ai · LeO AI</p>
    </div>
  )
}

export default function Login() {
  const { t } = useTranslation()
  const { login, loginWithGoogle, loginWithLinkedIn } = useAuth()
  const router    = useRouter()
  const rawRedirect=router.query.redirect
  const redirect=typeof rawRedirect==='string' && /^\/(?![\/\\])/.test(rawRedirect) && !rawRedirect.includes('\\') ? rawRedirect : null

  const [form,    setForm]    = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    setLoading(true); setError('')
    const res = await login(form.email, form.password)
    if (res.success) {
      // Checkout page handles paid-user redirect; auth callback handles OAuth flow
      router.push(redirect || '/dashboard')
    }
    else {
      // Show the actual error from auth — distinguishes "wrong password" from "timeout"
      setError(res.error || 'Invalid credentials. Try again.')
      setLoading(false)
    }
  }

  return (
    <>
      <Head><title>{t("common.signIn")} — LeO AI</title></Head>
      <div className="min-h-screen flex">
        {/* Left panel — rotating inspiration */}
        <LoginHero />

        {/* Right — form */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <div className="lg:hidden mb-8">
              <Link href="/" className="font-display font-black text-xl">
                LeO <span className="text-blue">AI</span>
              </Link>
            </div>

            <h1 className="font-display font-bold text-2xl mb-2">Sign in</h1>
            <p className="text-muted text-sm mb-8">
              No account?{' '}
              <Link 
                  href={redirect 
                    ? `/signup?redirect=${encodeURIComponent(redirect)}` 
                    : '/signup'} 
                  className="text-blue-bright hover:underline">Create one free</Link>
            </p>

            {error && (
              <div className="mb-5 p-4 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm break-words">{error}</div>
            )}

            {/* Google sign-in */}
            <button type="button" onClick={() => {
              loginWithGoogle(redirect || null)
            }}
              className="w-full flex items-center justify-center gap-3 py-3 border border-white/15 rounded-lg hover:border-white/30 hover:bg-white/[0.04] transition-all text-sm font-display font-bold text-white mb-5">
              <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 6.294C4.672 4.169 6.656 3.58 9 3.58z"/></svg>
              Continue with Google
            </button>

            {/* LinkedIn sign-in */}
            <button type="button" onClick={() => {
              loginWithLinkedIn(redirect || null)
            }}
              className="w-full flex items-center justify-center gap-3 py-3 border border-white/15 rounded-lg hover:border-white/30 hover:bg-white/[0.04] transition-all text-sm font-display font-bold text-white mb-5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              Continue with LinkedIn
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-muted">or sign in with email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <form onSubmit={submit} className="space-y-4">
              <Input label="Email"    type="email"    placeholder="you@company.com" value={form.email}    onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              <Input label="Password" type="password" placeholder="••••••••"       value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
              <div className="text-right">
                <Link href="/forgot-password" className="text-xs text-muted hover:text-blue-bright transition-colors">
                  Forgot your password?
                </Link>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-blue hover:bg-blue-bright text-white font-display font-bold rounded-lg transition-all shadow-[0_0_24px_rgba(26,110,255,0.4)] disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? <><Spinner /> {t('common.loading')}</> : t('common.signIn')}
              </button>
            </form>
          </div>
        </div>
      </div>
    <Footer variant="dark" />
    </>
  )
}
