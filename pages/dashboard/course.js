// pages/dashboard/course.js — Course player with Q&A scoring
import { useState, useRef, useEffect } from 'react'
import { trackFunnelStep } from '../../lib/gtm'
import { useAuth, useProgress } from '../../lib/auth'
import MultimodalDiagram from '../../components/MultimodalDiagram'
import NoEnrolmentMessage from '../../components/NoEnrolmentMessage'
import { useRouter } from 'next/router'
import { MODULES } from '../../data/modules'
import { JOURNEY_PRACTICE, JOURNEY_LESSON_PROMPTS } from '../../data/journey-practice'
import Link from 'next/link'
import { ProgressBar, TierBadge, Spinner, LessonFeedback, MobileLearnerNav } from '../../components/ui'
import Icon from '../../components/Icon'
import { ModuleOverview, ReadingOutline, LearningOutcomes, LearningRecap, LearningResources } from '../../components/LearningEnhancements'
import { prepareLesson } from '../../lib/lesson-navigation.mjs'
import learningStyles from '../../styles/LearningEnhancements.module.css'

// ── Quiz Component ────────────────────────────────────────────────────────────
const SIMULATION_LINKS = {"2":["workforce","Map a human–AI team and identify the accountable decision owner."],"4":["strategy","Compare the investment options against value, feasibility and risk."],"9":["strategy","Translate the budget choices into a benefit baseline and stage gates."],"10":["cyber","Review how approval, oversight and incident escalation protect stakeholders."],"14":["strategy","Convert your strategic investment decisions into a staged execution roadmap."],"15":["cyber","Apply the layered controls from this module in a fictional incident."],"16":["cyber","Translate the incident decisions into policy requirements and named owners."]}

function ModuleQuiz({ quiz, moduleId, onComplete, onContinue, continueLabel }) {
  const [current,  setCurrent]  = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [scores,   setScores]   = useState([])
  const [finished, setFinished] = useState(false)

  const q = quiz.questions[current]

  // PEER-REVIEW NOTE on scoring bug fix (15 May 2026):
  // Previous version had double-counting: choose() appended to scores AND
  // next()/totalCorrect ALSO appended the current selection. When the user
  // answered the LAST question correctly, the answer got counted twice
  // (e.g. 4 correct out of 5 displayed as 5/5 = 100%).
  // Fix: scores is the single source of truth. Once choose() runs, the answer
  // is in scores. next() and totalCorrect just read scores directly.

  const choose = (idx) => {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    // Compute the new scores synchronously so we can reference it
    // in next() without depending on React state batching timing.
    setScores(s => [...s, idx === q.correct ? 1 : 0])
  }

  const next = () => {
    if (current < quiz.questions.length - 1) {
      setCurrent(c => c + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setSelected(null)
      setAnswered(false)
    } else {
      setFinished(true)
      // Use scores directly — choose() already added the current answer.
      // We use functional form of setScores to GUARANTEE we read the
      // latest state, even if React batching hasn't flushed yet.
      setScores(latestScores => {
        const total = latestScores.reduce((a, b) => a + b, 0)
        onComplete && onComplete(total, quiz.questions.length)
        return latestScores  // no-op; we just used the callback to read state
      })
    }
  }

  // totalCorrect is just the sum of scores. No re-appending of current selection.
  const totalCorrect = scores.reduce((a, b) => a + b, 0)
  const pct = Math.round((totalCorrect / quiz.questions.length) * 100)
  const level = pct >= 80 ? 'Advanced' : pct >= 55 ? 'Intermediate' : 'Beginner'
  const levelColor = pct >= 80 ? 'text-success' : pct >= 55 ? 'text-amber-400' : 'text-blue-bright'

  if (finished) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">{pct >= 80 ? '🏆' : pct >= 55 ? '📈' : '📚'}</div>
          <h3 className="font-display font-bold text-2xl mb-2">Module Complete</h3>
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="font-display font-black text-3xl sm:text-4xl">{pct}%</span>
            <span className={`font-display font-bold text-xl ${levelColor}`}>{level}</span>
          </div>
          <p className="text-gray-500 text-sm">{totalCorrect} of {quiz.questions.length} questions correct</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Beginner', desc: 'Focus on re-reading the core concepts before applying', range: '0–54%', active: level === 'Beginner', color: 'text-blue-bright', border: 'border-blue/30' },
            { label: 'Intermediate', desc: 'Good foundation. Apply the frameworks and revisit gaps.', range: '55–79%', active: level === 'Intermediate', color: 'text-amber-400', border: 'border-amber-400/30' },
            { label: 'Advanced', desc: 'Strong grasp. Move confidently to implementation.', range: '80–100%', active: level === 'Advanced', color: 'text-success', border: 'border-success/30' },
          ].map(l => (
            <div key={l.label} className={`p-4 rounded-xl border ${l.active ? l.border + ' bg-gray-100' : 'border-gray-200'}`}>
              <div className={`font-display font-bold text-sm mb-1 ${l.active ? l.color : 'text-gray-500'}`}>{l.label}</div>
              <div className="text-xs text-gray-500 mb-2">{l.range}</div>
              {l.active && <div className="text-xs text-gray-800 leading-relaxed">{l.desc}</div>}
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
          <div className="text-xs font-display font-bold text-gray-500 uppercase tracking-wider mb-2">Next Steps</div>
          <p className="text-sm text-gray-800">
            {pct >= 80
              ? 'Excellent. Apply the frameworks to your organisation and proceed to the next module.'
              : pct >= 55
              ? 'Good progress. Review the questions you missed and apply the frameworks to a real scenario before moving on.'
              : 'Take time to re-read the module lessons. Focus on the Real-World Practice sections — they contain the most practical context. Retake the quiz when ready.'}
          </p>
        </div>

        {onContinue && (
          <div className="mt-6 text-center">
            <button onClick={onContinue}
              className="px-8 py-3.5 bg-blue hover:bg-blue-bright text-white font-display font-bold rounded-lg transition-all shadow-[0_0_24px_rgba(26,110,255,0.35)]">
              {continueLabel || 'Continue →'}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs font-display font-bold text-blue-bright uppercase tracking-wider mb-1">Module Quiz</div>
          <h3 className="font-display font-bold text-lg">Question {current + 1} of {quiz.questions.length}</h3>
        </div>
        <div className="flex gap-1.5">
          {quiz.questions.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-all ${
              i < scores.length
                ? scores[i] === 1 ? 'bg-success' : 'bg-red-400'
                : i === current ? 'bg-blue' : 'bg-blue/10'
            }`} />
          ))}
        </div>
      </div>

      <ProgressBar value={((current) / quiz.questions.length) * 100} className="mb-6" />

      <p className="text-base text-gray-900 leading-relaxed mb-6 font-display font-medium">{q.text}</p>

      <div className="space-y-3 mb-6">
        {q.options.map((opt, i) => {
          let cls = 'border-gray-200 text-gray-800 hover:border-blue/40 hover:bg-blue/5'
          if (answered) {
            if (i === q.correct) cls = 'border-success bg-success/10 text-gray-900'
            else if (i === selected && i !== q.correct) cls = 'border-red-400 bg-red-400/10 text-gray-900'
            else cls = 'border-gray-200 text-gray-500'
          }
          return (
            <button key={i} onClick={() => choose(i)}
              className={`w-full text-left p-4 rounded-xl border transition-all flex gap-4 items-start ${cls} ${answered ? 'cursor-default' : 'cursor-pointer'}`}>
              <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-display font-bold ${
                answered && i === q.correct ? 'border-success bg-success text-navy' :
                answered && i === selected && i !== q.correct ? 'border-red-400 bg-red-400 text-gray-900' :
                'border-gray-300'
              }`}>
                {answered && i === q.correct ? '✓' : answered && i === selected ? '✕' : String.fromCharCode(65 + i)}
              </div>
              <span className="text-sm leading-relaxed">{opt}</span>
            </button>
          )
        })}
      </div>

      {answered && (
        <div className="p-4 rounded-xl bg-blue/8 border border-blue/20 mb-5">
          <div className="text-xs font-display font-bold text-blue-bright uppercase tracking-wider mb-1">Explanation</div>
          <p className="text-sm text-gray-800 leading-relaxed">{q.explanation}</p>
        </div>
      )}

      {answered && (
        <button onClick={next}
          className="w-full py-3 bg-blue hover:bg-blue-bright text-white font-display font-bold rounded-lg transition-all">
          {current < quiz.questions.length - 1 ? 'Next Question →' : 'See My Results →'}
        </button>
      )}
    </div>
  )
}

// ── Lesson Content Renderer ───────────────────────────────────────────────────
function LessonContent({ content }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 lg:p-8 prose-lesson lesson-light course-lesson-content min-w-0 max-w-full"
      dangerouslySetInnerHTML={{ __html: content }} />
  )
}

// ── Main Course Page ──────────────────────────────────────────────────────────
export default function CoursePage({ onTab } = {}) {
  const { user, loading } = useAuth()
  const { isCompleted, markLessonComplete, getModuleProgress, getTotalProgress } = useProgress()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (!user) router.push('/login')
  }, [user, loading])

  // ── React to URL ?lesson= changes from outside (e.g. Resume button) ─────
  // CoursePage initialises with the right lesson on mount, but the dashboard
  // tab system means the component isn't remounted when switching back.
  useEffect(() => {
    if (!router.isReady) return
    const urlLesson = router.query.lesson
    if (urlLesson && typeof urlLesson === 'string' && accessible.find(l => l.id === urlLesson)) {
      setActiveLessonId(urlLesson)
      const modIdx = MODULES.findIndex(m => m.lessons.some(l => l.id === urlLesson))
      if (modIdx >= 0) {
        setActiveModIdx(modIdx)
        setExpanded(prev => ({ ...prev, [modIdx]: true }))
      }
    }
  }, [router.isReady, router.query.lesson])

  // Lesson tiers use the CONTENT vocabulary (individual/smb → Journey level,
  // enterprise → Pro level); user tiers use journey/pro. Map both sides
  // explicitly — comparing across vocabularies with indexOf returns -1, which
  // passes `<=` for everyone and silently disables tier gating entirely
  // (the bug that let Journey accounts open Pro-only modules).
  const LESSON_TIER_RANK = { individual: 0, smb: 0, enterprise: 1 }
  const USER_TIER_RANK   = { journey: 0, pro: 1 }
  const userLevel = user?.isDevUser ? 1 : (USER_TIER_RANK[user?.tier] ?? -1)
  const lessonAccessible = (l) => (LESSON_TIER_RANK[l.tier] ?? 1) <= userLevel

  const accessible = MODULES.flatMap((m, mi) =>
    m.lessons.filter(lessonAccessible)
      .map((l, li) => ({ ...l, moduleIdx: mi, moduleId: m.id, moduleNumber: m.number, moduleTitle: m.title, moduleIcon: m.icon }))
  )

  // ── Determine initial lesson: URL param → first incomplete → first lesson ──
  // Fixes the "resume always jumps to Lesson 1" bug.
  const getInitialLesson = () => {
    // 1. URL param takes priority (e.g. coming from /dashboard?lesson=m3-l2)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const urlLesson = params.get('lesson')
      if (urlLesson && accessible.find(l => l.id === urlLesson)) {
        return urlLesson
      }
    }
    // 2. First incomplete lesson (the user's resume point)
    const firstIncomplete = accessible.find(l => !isCompleted(l.id))
    if (firstIncomplete) return firstIncomplete.id
    // 3. Fallback: first accessible lesson
    return accessible[0]?.id || null
  }

  const initialLesson = getInitialLesson()
  const initialModIdx = initialLesson
    ? Math.max(0, MODULES.findIndex(m => m.lessons.some(l => l.id === initialLesson)))
    : 0

  const [activeModIdx,   setActiveModIdx]   = useState(initialModIdx)
  const [activeLessonId, setActiveLessonId] = useState(initialLesson)
  const [expanded,       setExpanded]       = useState({ [initialModIdx]: true })
  const [sidebarOpen,    setSidebarOpen]    = useState(false)
  const [completing,     setCompleting]     = useState(false)
  const [showQuiz,       setShowQuiz]       = useState(false)
  const [quizScores,     setQuizScores]     = useState({})
  const mainRef = useRef(null)
  const seededForAccount = useRef(null)

  useEffect(() => {
    if (!loading && user && activeLessonId && accessible.some(l => l.id === activeLessonId))
      trackFunnelStep('learning_started', user.tier)
  }, [loading, user?.id, user?.tier, activeLessonId])

  // Authentication resolves after the first render. Initialise resume only
  // once the account and its stored progress are available, without resetting
  // the learner's selection each time a lesson is marked complete.
  useEffect(() => {
    if (loading || !user?.id) return
    const key = `${user.id}:${user.tier || (user.isDevUser ? 'pro' : 'none')}`
    if (seededForAccount.current === key) return
    seededForAccount.current = key
    const target = getInitialLesson()
    if (!target) return
    const idx = MODULES.findIndex(m => m.lessons.some(l => l.id === target))
    setActiveLessonId(target)
    if (idx >= 0) {
      setActiveModIdx(idx)
      setExpanded(p => ({ ...p, [idx]: true }))
    }
  }, [loading, user?.id, user?.tier, user?.isDevUser])

  const activeLesson = accessible.find(l => l.id === activeLessonId)
  const activeMod    = MODULES[activeModIdx]
  const visibleModuleLessons = accessible.filter(l => l.moduleIdx === activeModIdx)
  const presentation = prepareLesson(activeLesson?.content, activeLesson?.id)
  const curIdx       = accessible.findIndex(l => l.id === activeLessonId)
  const prevLesson   = curIdx > 0 ? accessible[curIdx - 1] : null
  const nextLesson   = curIdx < accessible.length - 1 ? accessible[curIdx + 1] : null

  // Check if this is the last lesson in the current module (trigger quiz)
  const moduleQuiz = mod => mod?.quiz ? { ...mod.quiz, questions: mod.quiz.questions.filter(q => !q.tier || lessonAccessible(q)) } : null
  const activeQuiz = moduleQuiz(activeMod)
  const isLastLessonInModule = activeMod && activeMod.lessons.filter(lessonAccessible).at(-1)?.id === activeLessonId

  const goTo = (lesson) => {
    setActiveLessonId(lesson.id)
    setActiveModIdx(lesson.moduleIdx)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setExpanded(p => ({ ...p, [lesson.moduleIdx]: true }))
    setSidebarOpen(false)
    setShowQuiz(false)
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleComplete = async () => {
    setCompleting(true)
    await new Promise(r => setTimeout(r, 350))
    await markLessonComplete(activeLessonId, activeMod?.id)
    setCompleting(false)
    // If last lesson in module, show quiz
    if (isLastLessonInModule && activeQuiz) {
      setShowQuiz(true)
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (nextLesson) {
      setTimeout(() => goTo(nextLesson), 300)
    } else {
      // All lessons complete — check if this is the final accessible lesson
      const allDone = accessible.every(l => isCompleted(l.id) || l.id === activeLessonId)
      if (allDone) {
        setTimeout(() => router.push(`/course-complete?track=${user?.tier || 'unknown'}`), 500)
      }
    }
  }

  const handleQuizComplete = (correct, total) => {
    setQuizScores(s => ({ ...s, [activeMod.id]: { correct, total, pct: Math.round((correct/total)*100) } }))
  }

  // From the quiz results screen: next accessible lesson, or course completion
  // when this was the final module — the previous dead end.
  const handleQuizContinue = () => {
    if (nextLesson) { goTo(nextLesson); return }
    const incomplete = accessible.find(l => !isCompleted(l.id))
    if (incomplete) { goTo(incomplete); return }
    router.push(`/course-complete?track=${user?.tier || 'unknown'}`)
  }

  const totalPct = getTotalProgress()

  // Never return before the course player's state hooks. Auth may settle after mount,
  // and conditional useState/useRef calls otherwise break React's Rules of Hooks.
  if (loading || !user) return null
  if ((!user.tier || user.tier === 'parents') && !user.isDevUser) {
    return <NoEnrolmentMessage context="course" />
  }

  return (
    <div className="flex min-h-screen w-full min-w-0" data-testid="course-player">
      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 bottom-0 left-0 z-40 w-72 max-w-[calc(100vw-2rem)] shrink-0 bg-white border-r border-gray-200 shadow-sm
        flex flex-col overflow-hidden transition-transform duration-300 h-[100dvh]
        lg:translate-x-0 ${sidebarOpen ? 'translate-x-0 visible' : '-translate-x-full invisible lg:translate-x-0 lg:visible'}
      `} id="course-module-drawer" aria-label="Course modules">
        <div className="lg:hidden shrink-0 border-b border-gray-200">
          <div className="flex items-center justify-between gap-2 px-4 py-2"><span className="font-display font-bold text-sm text-gray-900">Course modules</span><button type="button" onClick={()=>setSidebarOpen(false)} className="min-h-[44px] min-w-[44px] text-sm font-semibold text-gray-700" aria-label="Close course modules">✕</button></div>
          <MobileLearnerNav onTab={onTab} onNavigate={()=>setSidebarOpen(false)} activeTab="course"/>
        </div>
        <div className="px-4 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-display font-bold text-gray-500 uppercase tracking-wider">Progress</span>
            <span className="text-xs font-display font-bold text-blue-bright">{totalPct}%</span>
          </div>
          <ProgressBar light value={totalPct} />
          <div className="text-xs text-gray-500 mt-1.5">
            {accessible.filter(l => isCompleted(l.id)).length} / {accessible.length} lessons
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {MODULES.map((mod, mi) => {
            const modLessons = mod.lessons.filter(lessonAccessible)
            if (!modLessons.length) return null
            const modProg    = getModuleProgress(mod)
            const isExpanded = !!expanded[mi]
            const isActiveMod = mi === activeModIdx
            const quizScore  = quizScores[mod.id]

            return (
              <div key={mod.id}>
                <button type="button" aria-expanded={isExpanded} onClick={() => setExpanded(p => ({ ...p, [mi]: !p[mi] }))}
                  className={`w-full flex items-center gap-3 px-4 py-3 border-b border-gray-100 transition-colors ${isActiveMod ? 'bg-blue/10' : 'hover:bg-gray-50'}`}>
                  <span className="flex-shrink-0 text-blue-bright"><Icon name={mod.icon} size={16} /></span>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-[10px] text-gray-500 font-display">M{mod.number}</div>
                    <div className="text-sm font-display font-bold text-gray-900 break-words">{mod.title}</div>
                    <ProgressBar light value={modProg} className="mt-1.5" />
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {quizScore && (
                      <span className={`text-[9px] font-display font-bold px-1.5 py-0.5 rounded-full ${
                        quizScore.pct >= 80 ? 'bg-success/20 text-success' :
                        quizScore.pct >= 55 ? 'bg-amber-400/20 text-amber-400' :
                        'bg-blue/20 text-blue-bright'
                      }`}>{quizScore.pct}%</span>
                    )}
                    <svg className={`w-3 h-3 text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                      fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
                  </div>
                </button>

                {isExpanded && (
                  <div className="bg-blue/[0.03] border-l-2 border-blue/20">
                    {modLessons.map((lesson, li) => {
                      const done   = isCompleted(lesson.id)
                      const active = lesson.id === activeLessonId
                      const al     = accessible.find(a => a.id === lesson.id)
                      return (
                        <button key={lesson.id} type="button" aria-current={active ? "step" : undefined} onClick={() => al && goTo(al)}
                          className={`min-h-[48px] w-full flex items-start gap-3 px-4 py-3 pl-7 border-b border-gray-100 transition-colors text-left ${active ? 'bg-emerald-50 border-l-4 border-l-emerald-700' : 'hover:bg-gray-50'}`}>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 text-[9px] ${done ? 'bg-success border-success text-navy font-bold' : active ? 'border-blue bg-blue/20' : 'border-gray-300'}`}>
                            {done ? '✓' : <span className="text-gray-500">{li + 1}</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm leading-snug ${active ? 'text-gray-900 font-display font-bold' : 'text-gray-700'}`}>{lesson.title}</div>
                            <div className="text-xs text-slate-600 mt-1">{active?'Current lesson':done?'Completed':'Not started'}{lesson.duration?' · '+lesson.duration:''}</div>
                            {lesson.tier && lesson.tier !== 'individual' && <TierBadge tier={lesson.tier} label={lesson.tier === 'smb' ? 'Journey' : 'Pro'} className="mt-1 text-[9px] py-0.5 px-2" />}
                          </div>
                        </button>
                      )
                    })}
                    {/* Quiz indicator */}
                    {mod.quiz && (
                      <div className={`flex items-center gap-3 px-4 py-2.5 pl-10 border-b border-gray-100 ${showQuiz && isActiveMod ? 'bg-blue/15' : ''}`}>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 text-[9px] ${quizScores[mod.id] ? 'bg-success border-success text-navy font-bold' : 'border-gray-300'}`}>
                          {quizScores[mod.id] ? '✓' : '?'}
                        </div>
                        <div className="text-[11px] text-gray-500">Module Quiz ({moduleQuiz(mod).questions.length} questions)</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div ref={mainRef} className="flex-1 w-0 min-w-0" data-testid="course-reading-pane">
        <div className="lg:hidden bg-white border-b border-gray-200 sticky top-0 z-20" data-testid="mobile-course-header">
          <MobileLearnerNav onTab={onTab} activeTab="course"/>
          <div className="flex items-center gap-2 px-3 py-2">
            <button type="button" onClick={() => setSidebarOpen(true)} className="text-gray-700 flex-shrink-0 min-w-[44px] min-h-[44px] grid place-items-center rounded-md hover:bg-gray-100" aria-label="Open course modules" aria-controls="course-module-drawer" aria-expanded={sidebarOpen}>
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-gray-500 font-display uppercase tracking-wider">Module {activeMod?.number} · Lesson {activeLesson?.number}</div>
              <div className="text-sm font-display font-bold text-gray-900 break-words leading-snug">{activeLesson?.title}</div>
            </div>
          </div>
        </div>

        <div className={learningStyles.professionalReading}>
          {showQuiz && activeQuiz ? (
            <>
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 bg-blue/10 border border-blue/25 rounded-full text-xs font-display font-bold text-blue-bright">Module {activeMod.number}</span>
                  <span className="px-3 py-1 bg-amber-400/10 border border-amber-400/25 rounded-full text-xs font-display font-bold text-amber-400">Knowledge Check</span>
                </div>
                <h1 className="font-display font-black text-2xl sm:text-3xl mb-2 break-words">Module Quiz: {activeMod.title}</h1>
                <p className="text-gray-500">{activeQuiz.questions.length} scenario-based questions. Instant feedback on each answer.</p>
              </div>
              <ModuleQuiz key={activeMod.id+'-'+userLevel} quiz={activeQuiz} moduleId={activeMod.id} onComplete={handleQuizComplete} onContinue={handleQuizContinue} continueLabel={nextLesson ? 'Continue to next module →' : 'Complete course 🎉'} />
              {nextLesson && (
                <div className="mt-6 text-center">
                  <button onClick={() => { setShowQuiz(false); goTo(nextLesson) }}
                    className="px-6 py-3 bg-blue hover:bg-blue-bright text-white font-display font-bold text-sm rounded-lg transition-all shadow-[0_0_18px_rgba(26,110,255,0.3)]">
                    Continue to Next Module →
                  </button>
                </div>
              )}
            </>
          ) : activeLesson ? (
            <>
              <ModuleOverview title={activeMod.title} description={activeMod.description} lessons={visibleModuleLessons} currentId={activeLessonId} isDone={isCompleted} goTo={goTo}/>
              <div className={learningStyles.readingGrid}>
               <div className={learningStyles.readingColumn}>
              <div className="mb-8">
                <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-blue/10 border border-blue/25 rounded-full text-xs font-display font-bold text-blue-bright">Module {activeLesson.moduleNumber}</span>
                    {activeLesson.duration && <span className="text-xs text-gray-500">{activeLesson.duration}</span>}
                    {activeLesson.tier && activeLesson.tier !== 'parents' && <TierBadge tier={activeLesson.tier} label={activeLesson.tier === 'enterprise' ? 'Pro' : 'Journey'} />}
                    {isCompleted(activeLessonId) && <span className="px-3 py-1 bg-success/10 border border-success/25 rounded-full text-xs font-display font-bold text-success">✓ Complete</span>}
                  </div>
                </div>
                <h1 className="font-display font-black leading-tight mb-2 break-words" style={{ fontSize: 'clamp(22px,3vw,34px)' }}>{activeLesson.title}</h1>
                <p className="text-gray-500">{activeLesson.moduleTitle}</p>
              </div>

              <ReadingOutline key={activeLessonId} topics={presentation.topics}/>
              <LearningOutcomes topics={presentation.topics}/>
              <LessonContent content={presentation.html} />
              {activeLesson && JOURNEY_LESSON_PROMPTS[activeLesson.id] && (
                <div className="my-5 flex gap-3 rounded-xl border border-blue/20 bg-blue/5 p-4" data-testid="journey-lesson-practice">
                  <span aria-hidden="true" className="text-xl">✍️</span>
                  <div>
                    <div className="mb-1 text-[11px] font-display font-bold uppercase tracking-wider text-blue-bright">Try it yourself</div>
                    <p className="text-sm text-gray-700 leading-relaxed">{JOURNEY_LESSON_PROMPTS[activeLesson.id]}</p>
                  </div>
                </div>
              )}
              {activeLessonId === 'm13-l3' && <MultimodalDiagram />}

              {/* A single practical exercise per Journey module, on its final lesson.
                  Optional and non-persistent: existing progress and quiz scoring are unchanged. */}
              {isLastLessonInModule && JOURNEY_PRACTICE[activeMod?.id] && (
                <section className="my-6 rounded-2xl border border-blue/20 bg-white shadow-sm p-5 sm:p-7" aria-label="Put this module into practice" data-testid="journey-practice">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="text-xs font-display font-extrabold uppercase tracking-wider text-blue-bright">Put it into practice · {JOURNEY_PRACTICE[activeMod.id].time}</div>
                  </div>
                  <h2 className="font-display text-xl font-bold text-gray-900 mb-2">{JOURNEY_PRACTICE[activeMod.id].title}</h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-4">{JOURNEY_PRACTICE[activeMod.id].objective}</p>
                  <details className="group rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <summary className="cursor-pointer font-display font-bold text-sm text-gray-900">Show the step-by-step exercise</summary>
                    <ol className="mt-4 ml-5 list-decimal space-y-2 text-sm leading-relaxed text-gray-700">
                      {JOURNEY_PRACTICE[activeMod.id].steps.map((step,i) => <li key={i}>{step}</li>)}
                    </ol>
                    <div className="mt-4 rounded-lg bg-green-50 border border-green-100 p-3 text-sm text-gray-700">
                      <strong className="block text-green-800 mb-1">Your evidence</strong>
                      {JOURNEY_PRACTICE[activeMod.id].evidence}
                    </div>
                    <p className="mt-3 text-sm text-gray-600"><strong>Reflect:</strong> {JOURNEY_PRACTICE[activeMod.id].reflection}</p>
                    <p className="mt-3 text-xs text-gray-500">Use fictional or authorised data only. Activities do not affect your saved course progress.</p>
                  </details>
                </section>
              )}

              {isLastLessonInModule && activeMod?.templateFields && (
                <section className="my-6 rounded-2xl border border-blue/20 bg-white p-5 text-gray-900" aria-label="Module simulation and framework">
                  <h2 className="font-display font-bold text-xl">Simulate · Build · Apply</h2>
                  <p className="mt-2 text-sm text-gray-600">Try the fictional mission, then adapt this editable framework to an authorised use case. The exercise is optional and does not change saved progress.</p>
                  <div className="mt-4 flex flex-wrap gap-3"><Link href={'/simulation-lab#'+activeMod.simulation} className="font-bold text-sm text-blue-bright">Open module simulation →</Link><button type="button" className="font-bold text-sm text-blue-bright" onClick={()=>{const lines=[activeMod.deliverable,'LeO AI — educational template','Use fictional or authorised data. Validate with accountable owners.','',...activeMod.templateFields.flatMap(field=>[field, '________________________________________','']),'Owner: __________________','Review date: __________________'];const url=URL.createObjectURL(new Blob([lines.join('\\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=activeMod.templateId+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Download editable framework ↓</button></div>
                </section>
              )}

              {isLastLessonInModule && (SIMULATION_LINKS[activeMod?.number] || activeMod?.number===8) && (
                <section className="my-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-slate-900" aria-label="Optional interactive practice">
                  <h2 className="font-display font-bold text-lg">Put your learning into action</h2>
                  <p className="mt-2 text-sm">{activeMod.number===8?'Build a prompt using context, task, guardrails and output format. Compare the illustrative answers.':SIMULATION_LINKS[activeMod.number][1]}</p>
                  <Link href={activeMod.number===8?'/prompt-lab':'/simulation-lab#'+SIMULATION_LINKS[activeMod.number][0]} className="inline-block mt-3 font-bold text-sm text-indigo-700">{activeMod.number===8?'Open Prompt Lab →':'Open related simulation →'}</Link>
                </section>
              )}

              {/* Deliverable callout at end of module */}
              {isLastLessonInModule && activeMod && (
                <div className="bg-success/5 border border-success/20 rounded-xl p-6 my-6 flex gap-4">
                  <span className="text-3xl flex-shrink-0">📋</span>
                  <div>
                    <div className="text-xs font-display font-bold text-success uppercase tracking-wider mb-1">Module Deliverable</div>
                    <h3 className="font-display font-bold text-lg mb-2">{activeMod.deliverable}</h3>
                    <p className="text-sm text-gray-500 mb-3">Complete this deliverable using the frameworks covered above before taking the module quiz.</p>
                  </div>
                </div>
              )}

              <LearningRecap lesson={activeLesson} lessons={visibleModuleLessons} isDone={isCompleted} goTo={goTo}/>
              <LearningResources key={activeMod.id} lesson={activeLesson} lessons={visibleModuleLessons} allLessons={accessible} scope={activeMod.id} prompts={JOURNEY_LESSON_PROMPTS}/>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-gray-200">
                <button onClick={() => prevLesson && goTo(prevLesson)}
                  className={`flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors ${!prevLesson ? 'invisible' : ''}`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
                  Previous
                </button>
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {!isCompleted(activeLessonId) ? (
                    <button onClick={handleComplete} disabled={completing}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#176b5d] border border-[#176b5d] text-[#ffffff] font-display font-bold text-sm rounded-lg hover:bg-[#0c5347] transition-all disabled:opacity-50">
                      {completing ? <Spinner size="sm"/> : '✓'} Mark Complete
                    </button>
                  ) : (
                    <span className="px-4 py-2 bg-success/10 border border-success/25 rounded-lg text-xs font-display font-bold text-success">✓ Complete</span>
                  )}
                  {isLastLessonInModule && activeQuiz && isCompleted(activeLessonId) && (
                    <button onClick={() => setShowQuiz(true)}
                      className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-navy font-display font-bold text-sm rounded-lg transition-all">
                      Take Module Quiz →
                    </button>
                  )}
                  {nextLesson && !isLastLessonInModule && (
                    <button onClick={() => goTo(nextLesson)}
                      className="px-5 py-2.5 bg-blue hover:bg-blue-bright text-white font-display font-bold text-sm rounded-lg transition-all shadow-[0_0_18px_rgba(26,110,255,0.3)]">
                      Next →
                    </button>
                  )}
                </div>
              </div>

              {!nextLesson && isCompleted(activeLessonId) && !showQuiz && (
                <div className="mt-10 text-center p-10 bg-blue/5 border border-blue/20 rounded-2xl">
                  <div className="text-5xl mb-4">🎉</div>
                  <h2 className="font-display font-black text-xl sm:text-2xl mb-2 break-words">Great progress — you're nearly there.</h2>
                  <p className="text-gray-500 mb-6">One final module quiz to lock in what you've learned. You've got this.</p>
                  {activeQuiz && (
                    <button onClick={() => setShowQuiz(true)}
                      className="px-8 py-3 bg-amber-400 hover:bg-amber-300 text-navy font-display font-bold rounded-lg transition-all">
                      Take Final Quiz →
                    </button>
                  )}
                </div>
              )}
               </div>
               <ReadingOutline desktop topics={presentation.topics}/>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 py-20">Select a lesson from the sidebar to begin.</div>
          )}
        </div>
      </div>
    </div>
  )
}
