// pages/dashboard/index.js — /dashboard
import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth, useProgress, withAuth } from '../../lib/auth'
import NoEnrolmentMessage from '../../components/NoEnrolmentMessage'
import FeedbackWidget from '../../components/FeedbackWidget'
import { MODULES, getLessonsForTier } from '../../data/modules'
import { Sidebar, MobileLearnerNav, Card, ProgressBar, Button, SectionLabel, TierBadge, Reveal } from '../../components/ui'
import Icon from '../../components/Icon'

// Sub-pages (lazy-loaded as components)
import CoursePage    from './course'
import AccountPage   from './account'

function Dashboard() {
  const { user } = useAuth()
  const { getTotalProgress, getModuleProgress, isCompleted, getNextLesson } = useProgress()
  const [tab, setTab] = useState('home')

  const router = useRouter()
  useEffect(() => {
    const syncTab = () => {
      const hash = window.location.hash.replace('#','')
      setTab(['home','course','account'].includes(hash) ? hash : 'home')
    }
    syncTab()
    window.addEventListener('hashchange', syncTab)
    router.events.on('hashChangeComplete', syncTab)
    router.events.on('routeChangeComplete', syncTab)
    return () => {
      window.removeEventListener('hashchange', syncTab)
      router.events.off('hashChangeComplete', syncTab)
      router.events.off('routeChangeComplete', syncTab)
    }
  }, [router.events])

  const switchTab = (t) => { setTab(t); window.location.hash = t }

  // ── Switch to course tab AND deep-link to a specific lesson ─────────────
  // CoursePage reads ?lesson=<id> on mount to set the right initial lesson.
  const goToLesson = (lessonId) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location)
      url.searchParams.set('lesson', lessonId)
      url.hash = 'course'
      window.history.replaceState({}, '', url.toString())
    }
    setTab('course')
  }

  // Patch 7: unpaid users see NoEnrolmentMessage
  if (!user?.tier && !user?.isDevUser) {
    return <NoEnrolmentMessage context="dashboard" />
  }

  const accessible = getLessonsForTier(user.isDevUser ? 'pro' : user.tier)
  const visibleModules = MODULES.filter(m => accessible.some(l => l.moduleId === m.id))
  const totalPct = getTotalProgress()
  const nextLesson = getNextLesson(accessible)
  const completedMods = visibleModules.filter(m => accessible.filter(l => l.moduleId === m.id).every(l => isCompleted(l.id))).length

  return (
    <>
      <Head><title>Dashboard — LeO AI</title></Head>
      <div className="min-h-screen flex w-full min-w-0 bg-gray-50">
        <Sidebar activeTab={tab} onTab={switchTab} user={user} />
        <main className="flex-1 w-0 min-w-0 lg:ml-56 min-h-screen">
          {tab !== 'course' && <MobileLearnerNav onTab={switchTab} activeTab={tab} className="lg:hidden sticky top-0 z-20"/>}
          {tab === 'home'      && <HomeTab user={user} totalPct={totalPct} completedMods={completedMods} nextLesson={nextLesson} visibleModules={visibleModules} completedModules={visibleModules.length} switchTab={switchTab} goToLesson={goToLesson} getModuleProgress={getModuleProgress} isCompleted={isCompleted} />}
          {tab === 'course'    && <CoursePage onTab={switchTab} />}
          {tab === 'account'   && <AccountPage />}
        </main>
      </div>
    </>
  )
}

// The resume target for a module is always within the learner's purchased tier.
function accessibleForDashboard(module, user) {
  const allowedIds = new Set(getLessonsForTier(user.isDevUser ? 'pro' : user.tier).map(l => l.id))
  return module.lessons.filter(l => allowedIds.has(l.id))
}

function HomeTab({ user, totalPct, completedMods, nextLesson, visibleModules, completedModules, switchTab, goToLesson, getModuleProgress, isCompleted }) {
  const trial = user.tier === 'journey' && Boolean(user.journeyExpiresAt)
  const trialDays = trial ? Math.max(0, Math.ceil((new Date(user.journeyExpiresAt).getTime() - Date.now()) / 86400000)) : 0
  const accessLabel = trial ? `${Number.isFinite(trialDays) ? trialDays : 0}d` : user.tier === 'parents' ? 'Free' : '∞'
  const accessDetail = trial ? 'complimentary access remaining' : user.tier === 'parents' ? 'parents & caregivers' : 'lifetime · 12 months updates'
  const exportLearningRecord = () => {
    const completed = visibleModules.filter(mod => getModuleProgress(mod) === 100)
    const rows = completed.map(mod => `- Module ${mod.number}: ${mod.title}\n  Suggested work product: ${mod.deliverable || 'See module workbook'}`)
    const content = ['# LeO AI — personal learning record', `Generated: ${new Date().toISOString().slice(0,10)}`, `Learning path: ${user.tier === 'pro' ? 'The Pro' : 'Starting the Journey'}`, `Recorded lesson progress: ${totalPct}%`, '', '## Completed modules on this path', ...(rows.length ? rows : ['No completed modules yet.']), '', 'This personal record reflects recorded lesson completion, not independently assessed work, certification, or accreditation. Add your own work examples separately.'].join('\n')
    const url = URL.createObjectURL(new Blob([content], {type:'text/markdown;charset=utf-8'}))
    const link = document.createElement('a'); link.href = url; link.download = 'leo-learning-record.md'; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="p-4 sm:p-8 lg:p-10 max-w-4xl min-w-0">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1 flex-wrap">
          <h1 className="font-display font-black text-2xl sm:text-3xl break-words">Welcome back, {user.name?.split(' ')[0] || 'there'} 👋</h1>
          {user.isDevUser && <TierBadge tier="enterprise" label="Dev Access" />}
        </div>
        <p className="text-gray-500">{totalPct === 0 ? "Let's get you started — one focused lesson at a time." : totalPct === 100 ? "You've completed the pathway. Revisit anything any time." : "You're making real progress. Pick up where you left off."}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        {[
          { val:`${totalPct}%`,       label:'Progress',  sub:'course complete',        color:'text-blue-bright' },
          { val:`${completedMods}/${completedModules}`, label:'Modules',   sub:'completed',              color:'text-success' },
          { val:accessLabel,           label:'Access',    sub:accessDetail, color:'text-success' },
        ].map((k,i) => (
          <Card light key={i} className="p-3 sm:p-5 min-w-0">
            <div className={`font-display font-black text-xl sm:text-3xl mb-1 ${k.color}`}>{k.val}</div>
            <div className="text-xs font-display font-bold text-gray-900">{k.label}</div>
            <div className="text-xs text-gray-500">{k.sub}</div>
          </Card>
        ))}
      </div>

      {/* Printable exercises for all twelve Starting the Journey modules. */}
      {(user.tier === 'journey' || user.tier === 'pro' || user.isDevUser) && (
        <Card light className="p-5 mb-5 border-blue/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-[11px] font-display font-bold text-blue-bright uppercase tracking-wider mb-1">Practical workbook</div>
              <h2 className="font-display font-bold text-lg text-gray-900">Turn each module into a real work product</h2>
              <p className="text-sm text-gray-500 mt-1">Twelve applied exercises, checklists and reflection questions. Print or save as PDF.</p>
            </div>
            <Link href="/journey-guide" className="inline-flex flex-shrink-0 items-center justify-center rounded-lg border border-blue/30 px-4 py-3 text-sm font-display font-bold text-blue-bright hover:bg-blue/5">
              Open workbook →
            </Link>
          </div>
        </Card>
      )}

      {(user.tier === 'journey' || user.tier === 'pro') && (
        <Card light className="p-5 mb-5">
          <h2 className="font-display font-bold text-lg text-gray-900">Your learning record</h2>
          <p className="text-sm text-gray-500 mt-1 mb-3">Download a personal summary of completed modules and suggested deliverables. It is not an accredited qualification or verified portfolio.</p>
          <Button variant="ghost" onClick={exportLearningRecord}>Download learning record ↓</Button>
          {trial && <div className="mt-3"><Link href="/checkout?tier=journey" className="text-sm font-semibold text-blue-bright underline">Keep Journey access after your complimentary period →</Link></div>}
        </Card>
      )}

      {/* Progress */}
      <Card light className="p-5 mb-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-display font-bold">Course Progress</span>
          <span className="text-sm font-display font-bold text-blue-bright">{totalPct}%</span>
        </div>
        <ProgressBar light value={totalPct} className="mb-2" />
        <p className="text-xs text-gray-500">
          {totalPct === 0   && 'Start with Module 1 — your first 15 minutes set the tone.'}
          {totalPct > 0 && totalPct < 100 && 'Great progress — you\'re building real AI confidence.'}
          {totalPct === 100 && '🎉 Pathway complete. You\'ve earned it.'}
        </p>
      </Card>

      {/* Milestone reinforcement — shows once you cross 25/50/75% */}
      {totalPct >= 25 && totalPct < 100 && (
        <div className="bg-success/5 border border-success/20 rounded-xl px-5 py-3 mb-5 flex items-center gap-3">
          <span className="text-lg" aria-hidden="true">
            {totalPct >= 75 ? '🎯' : totalPct >= 50 ? '🌟' : '✨'}
          </span>
          <p className="text-sm text-gray-500 leading-relaxed">
            {totalPct >= 75 && "You're in the final stretch — most of the path is behind you."}
            {totalPct >= 50 && totalPct < 75 && "You're more than halfway through. Real AI confidence is building."}
            {totalPct >= 25 && totalPct < 50 && "Solid start — you're building a foundation that compounds."}
          </p>
        </div>
      )}

      {/* Resume */}
      {nextLesson && (
        <div className="bg-blue/5 border border-blue/30 rounded-xl p-5 mb-8 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-display font-bold text-blue-bright uppercase tracking-wider mb-1">
              {totalPct === 0 ? 'Start Here' : `Welcome back — ready to continue?`}
            </div>
            <div className="font-display font-bold text-base text-gray-900 mb-0.5 truncate">{nextLesson.title}</div>
            <div className="text-sm text-gray-500 truncate">Module {nextLesson.moduleNumber}: {nextLesson.moduleTitle}</div>
          </div>
          <button onClick={() => goToLesson(nextLesson.id)}
            className="flex-shrink-0 px-5 py-2.5 bg-blue hover:bg-blue-bright text-white font-display font-bold text-sm rounded-lg transition-all shadow-[0_0_18px_rgba(26,110,255,0.35)] whitespace-nowrap">
            {totalPct === 0 ? 'Start →' : 'Continue →'}
          </button>
        </div>
      )}

      {/* Tier-specific callout */}
      {user.tier === 'pro' && (
        <div className="mb-8 p-6 rounded-xl bg-purple-400/5 border border-purple-400/20">
          <div className="flex items-start gap-4 mb-4">
            <span className="text-2xl">🏢</span>
            <div>
              <div className="text-xs font-display font-bold text-purple-300 uppercase tracking-wider mb-1">Enterprise Access</div>
              <h3 className="font-display font-bold text-base mb-1">Your full transformation toolkit is unlocked</h3>
              <p className="text-sm text-gray-500">Operating model, data readiness program, governance frameworks, command centre design — all included.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[['⚙️','Operating Model'],['🗄️','Data Readiness'],['⚖️','Governance'],['🖥️','Command Centre']].map(([icon,label]) => (
              <button key={label} onClick={() => switchTab('course')}
                className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-left hover:border-purple-400/30 transition-colors">
                <div className="text-xl mb-1">{icon}</div>
                <div className="text-xs font-display font-bold text-gray-900">{label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Module list */}
      <div className="mb-6">
        <div className="text-xs font-display font-bold text-gray-500 uppercase tracking-widest mb-4">All Modules</div>
        <div className="space-y-3">
          {visibleModules.map(mod => {
            const modLessons = accessibleForDashboard(mod, user)
            const resumeLesson = modLessons.find(l => !isCompleted(l.id)) || modLessons[0]
            const prog  = getModuleProgress(mod)
            const isDone = prog === 100
            const isIP   = prog > 0 && prog < 100
            return (
              <button key={mod.id} onClick={() => goToLesson(resumeLesson.id)} className="w-full text-left">
                <Card light hover className={`p-4 ${isIP ? 'border-blue/25 bg-blue/[0.03]' : ''}`}>
                  <div className="flex items-center gap-4">
                    <span className="w-8 flex justify-center flex-shrink-0 text-blue-bright"><Icon name={mod.icon} size={20} /></span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs text-gray-500 font-display">Module {mod.number}</span>
                        {isDone && <span className="text-[10px] font-display font-bold text-success bg-success/10 border border-success/20 px-2 py-0.5 rounded-full">Complete</span>}
                        {isIP   && <span className="text-[10px] font-display font-bold text-blue-bright bg-blue/10 border border-blue/20 px-2 py-0.5 rounded-full">In Progress</span>}
                      </div>
                      <div className="font-display font-bold text-sm text-gray-900 truncate">{mod.title}</div>
                      <ProgressBar light value={prog} className="mt-2" />
                    </div>
                    <svg className="text-gray-500 flex-shrink-0 w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      </div>

      {/* Upgrade prompt */}
      {user.tier !== 'pro' && (
        <Card light className="p-6">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🚀</span>
            <div className="flex-1">
              <h3 className="font-display font-bold text-base mb-1">
                {user.tier === 'journey' ? 'Upgrade to The Pro for orchestration and governance' : 'Upgrade to The Pro for the full transformation program'}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {user.tier === 'journey'
                  ? 'Unlock the advanced orchestration, governance and operating-model modules. Eligible completed Journey payments are credited towards Pro.'
                  : 'Add the enterprise operating model, data readiness, governance frameworks and the 90-day execution roadmap.'}
              </p>
              <Button variant="ghost" href="/checkout?tier=pro" className="text-sm px-5 py-2.5">
                Review Pro upgrade →
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Feedback */}
      <Card light className="p-6 mt-5">
        <FeedbackWidget course={user.tier || 'general'} />
      </Card>
    </div>
  )
}

export default withAuth(Dashboard)
