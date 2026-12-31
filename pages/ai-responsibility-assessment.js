import { useRef, useState } from 'react'
import Link from 'next/link'
import { MessageCircle, Layers, Bot, ClipboardList, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import PublicPageMeta from '../components/PublicPageMeta'
import { principles, groups, contexts, options, evaluateAssessment, buildReviewPrompt } from '../data/ai-design-principles.mjs'

const contextIcons = [MessageCircle, Layers, Bot]

export default function AIResponsibilityAssessment() {
  const [context, setContext] = useState('')
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [feedback, setFeedback] = useState('')
  const resultsRef = useRef(null)
  const promptRef = useRef(null)
  const result = evaluateAssessment(answers)
  const activeContext = contexts.find(c => c.id === context)

  function selectContext(id) {
    setContext(id)
    setAnswers({})
    setSubmitted(false)
    setFeedback('')
  }
  function answer(id, value) {
    setAnswers(previous => ({ ...previous, [id]: value }))
    setSubmitted(false)
    setFeedback('')
  }
  function submit(event) {
    event.preventDefault()
    if (!context || !result.complete) return
    setSubmitted(true)
    setFeedback('')
    requestAnimationFrame(() => resultsRef.current?.focus())
  }
  function reset() {
    setContext('')
    setAnswers({})
    setSubmitted(false)
    setFeedback('')
    requestAnimationFrame(() => document.getElementById('assessment-context')?.focus())
  }
  async function copyReport() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard not available')
      await navigator.clipboard.writeText(buildReviewPrompt(context, result))
      setFeedback('Copied. Paste into your AI companion.')
    } catch {
      promptRef.current?.focus()
      promptRef.current?.select()
      setFeedback('Report selected. Use your device’s Copy command.')
    }
  }

  return <>
    <PublicPageMeta title="Free AI Responsibility Assessment | LeO AI" description="Assess an AI conversation, project or agent against ten responsible AI design principles. Get a private, practical improvement plan and copy a review prompt. No account needed." path="/ai-responsibility-assessment" />
    <Nav />
    <main className="assessment-page min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link href="/ai-design-principles" className="text-sm font-semibold text-slate-600 hover:text-slate-900">← AI Design Principles</Link>
        <header className="assessment-hero">
          <p className="eyebrow">Learning Online · LeO AI</p>
          <h1>AI Responsibility Assessment</h1>
          <p className="intro">Assess how responsibly an AI interaction, project or agent is designed. Identify gaps across our ten principles and turn them into practical next steps.</p>
          <p className="meta">Free · No account required · Answers stay on this page</p>
        </header>

        <form onSubmit={submit}>
          <fieldset className="surface context-section" id="assessment-context" tabIndex={-1}>
            <legend className="sr-only">Choose what you want to assess</legend>
            <h2>What are you assessing?</h2>
            <p className="muted">Choose one type. Changing the type clears your answers.</p>
            <div className="context-grid">
              {contexts.map((item, i) => {
                const Symbol = contextIcons[i]
                return <label className={'context-option ' + (context === item.id ? 'selected' : '')} key={item.id}>
                  <input type="radio" name="assessment-context" value={item.id} checked={context === item.id} onChange={() => selectContext(item.id)} />
                  <Symbol aria-hidden="true" size={24} strokeWidth={1.7} />
                  <span><strong>{item.title}</strong><small>{item.description}</small></span>
                </label>
              })}
            </div>
          </fieldset>

          {activeContext && <section className="question-section" aria-labelledby="questions-title">
            <div className="section-head">
              <div><h2 id="questions-title">Assess the ten principles</h2><p className="muted">{activeContext.guidance}</p></div>
              <div className="progress-box"><div className="progress-label"><span>Completed</span><strong data-testid="assessment-progress">{result.answered}/10</strong></div><progress value={result.answered} max={10} aria-label="Questions answered" /></div>
            </div>
            {groups.map(group => <section key={group.title} className="question-group" aria-label={group.title}>
              <h3>{group.title}</h3>
              <div className="question-grid">
                {principles.slice(group.start, group.end).map((p, i) => <fieldset key={p.id} className="surface question" data-testid="assessment-question">
                  <legend className="sr-only">{p.title}</legend>
                  <div className="question-title"><span className="number">{String(group.start + i + 1).padStart(2, '0')}</span><h4>{p.title}</h4>{p.critical && <small className="critical-tag">Priority safeguard</small>}</div>
                  <p>{p.question}</p>
                  <div className="answer-grid">
                    {options.map(option => <label className={'answer-option ' + (answers[p.id] === option.id ? 'selected' : '')} key={option.id}>
                      <input type="radio" name={'principle-' + p.id} value={option.id} checked={answers[p.id] === option.id} onChange={() => answer(p.id, option.id)} />
                      <span>{option.label}</span>
                    </label>)}
                  </div>
                </fieldset>)}
              </div>
            </section>)}
            <div className="surface submit-panel">
              <div><strong>{result.complete ? 'Ready to review your results' : 'Answer all ten questions to see your results.'}</strong><p className="muted">“Not sure” is a valid answer. Honest uncertainty is more useful than an inflated score.</p></div>
              <button className="primary" type="submit" disabled={!result.complete}>View my assessment</button>
            </div>
          </section>}
        </form>

        {submitted && result.complete && <section ref={resultsRef} tabIndex={-1} className="surface results" aria-labelledby="results-title">
          <header className="result-head">
            <div><p className="eyebrow">Your self-assessment</p><h2 id="results-title">Your responsibility snapshot</h2><p className="muted">{activeContext.title} · {result.label}</p></div>
            <div className="score"><strong data-testid="assessment-score">{result.score}/100</strong><span>Self-reported score</span></div>
          </header>
          <div className={'notice ' + (result.critical.length ? 'priority-notice' : 'neutral-notice')} data-testid="assessment-notice">
            {result.critical.length ? <AlertTriangle aria-hidden="true" size={22} /> : <CheckCircle2 aria-hidden="true" size={22} />}
            <div><strong>{result.critical.length ? 'Address priority safeguards before consequential use.' : 'Continue checking real-world outcomes.'}</strong><p>{result.critical.length ? 'Do not rely on the AI for high-impact decisions or allow consequential autonomous actions until these gaps are addressed and appropriately reviewed: ' + result.critical.map(p => p.title).join(', ') + '.' : 'Your answers report that the priority safeguards have been addressed and checked. Review the evidence, residual risks and any changes to use or scope.'}</p></div>
          </div>
          <p className="disclaimer">This educational self-assessment is not an independent audit, certification, legal compliance determination or proof of safety. All ten principles are equally weighted (2 points for addressed and checked, 1 for partly addressed, 0 for not addressed or not sure). A high score never overrides an unresolved priority safeguard.</p>
          <h3 className="result-subhead">Your principle-by-principle profile</h3>
          <div className="bars">
            {result.entries.map(p => <div className="bar-row" key={p.id}>
              <span>{p.title}</span><div className="bar-track" aria-hidden="true"><div className={'bar-fill ' + (p.response.score === 2 ? 'full' : 'partial')} style={{width: (p.response.score * 50) + '%'}} /></div><small>{p.response.label}</small>
            </div>)}
          </div>
          <h3 className="result-subhead">Your practical improvement plan</h3>
          {result.gaps.length ? <ol className="action-list">{[...result.gaps].sort((a,b) => Number(b.critical) - Number(a.critical) || a.response.score - b.response.score).map(p => <li key={p.id}><strong>{p.title}{p.critical ? ' · Priority safeguard' : ''}</strong><p>{p.action}</p></li>)}</ol> : <p className="muted">No gaps were reported. Recheck when the purpose, data, users, model, permissions or environment change, and monitor outcomes.</p>}
          <div className="report-panel">
            <div><h3>Discuss these results with your AI companion</h3><p className="muted">Copy the structured, non-sensitive review prompt. Ask the AI to challenge your answers and propose improvements, not to certify your system.</p><button type="button" className="primary" onClick={copyReport}><ClipboardList size={18} aria-hidden="true" /> Copy review prompt</button><p className="copy-feedback" role="status" aria-live="polite">{feedback}</p></div>
            <div><label htmlFor="assessment-review">Assessment review prompt</label><textarea id="assessment-review" ref={promptRef} readOnly rows={9} value={buildReviewPrompt(context, result)} /></div>
          </div>
          <button className="secondary" type="button" onClick={reset}>Start a new assessment</button>
        </section>}
      </div>
    </main>
    <Footer variant="light" />
    <style jsx>{`
      .assessment-page { background: #f8fafc; color: #111827; }
      .assessment-hero { padding: 30px 0 26px; max-width: 850px; }
      .eyebrow { color: #526579; text-transform: uppercase; letter-spacing: .075em; font-size: .75rem; font-weight: 700; }
      h1 { font-size: clamp(2.2rem, 5vw, 4rem); font-weight: 800; letter-spacing: -.055em; line-height: 1.1; margin: 10px 0 12px; }
      h2 { font-size: clamp(1.25rem, 2.5vw, 1.65rem); font-weight: 800; letter-spacing: -.025em; line-height: 1.2; }
      .intro { color: #475569; line-height: 1.6; font-size: 1.075rem; margin-bottom: 10px; max-width: 720px; }
      .meta { font-size: .85rem; color: #36594c; font-weight: 700; }
      .surface { background: #fff; border: 1px solid #dce3ea; border-radius: 16px; min-width: 0; }
      .context-section { padding: 20px; }
      .muted { color: #475569; font-size: .9rem; line-height: 1.5; margin: 6px 0; }
      .context-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 10px; margin-top: 15px; }
      .context-option { border: 1px solid #dce3ea; background: #f8fafc; color: #26374f; border-radius: 10px; padding: 14px; display: flex; gap: 10px; align-items: center; cursor: pointer; min-width: 0; }
      .context-option :global(svg) { flex-shrink: 0; }
      .context-option strong, .context-option small { display: block; }
      .context-option strong { font-size: .94rem; }
      .context-option small { font-size: .8rem; line-height: 1.4; color: #475569; margin-top: 3px; }
      input[type="radio"] { accent-color: #36594c; width: 18px; height: 18px; flex-shrink: 0; }
      .selected { background: #eef4f0 !important; border-color: #597d6a !important; }
      .question-section { margin-top: 26px; }
      .section-head { display: flex; gap: 15px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
      .section-head > div:first-child { flex: 1 1 280px; }
      .progress-box { flex: 0 1 190px; min-width: 150px; }
      .progress-label { display: flex; justify-content: space-between; font-size: .85rem; color: #43566b; }
      progress { width: 100%; height: 9px; border: none; border-radius: 4px; overflow: hidden; background: #e2e8f0; color: #36594c; }
      progress::-webkit-progress-bar { background: #e2e8f0; }
      progress::-webkit-progress-value { background: #36594c; }
      progress::-moz-progress-bar { background: #36594c; }
      .question-group { margin-top: 24px; }
      .question-group h3 { color: #526579; font-size: .86rem; font-weight: 800; margin-bottom: 9px; }
      .question-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
      .question { padding: 16px; }
      .question-title { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
      .number { font-size: .72rem; color: #526579; font-weight: 800; }
      h4 { font-size: 1rem; font-weight: 800; }
      .critical-tag { font-size: .68rem; color: #72501e; background: #fbf3e5; font-weight: 700; border-radius: 5px; padding: 3px 6px; }
      .question p { font-size: .88rem; line-height: 1.5; color: #475569; margin: 9px 0 13px; }
      .answer-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 7px; }
      .answer-option { min-height: 46px; border: 1px solid #dce3ea; border-radius: 8px; padding: 7px 8px; cursor: pointer; display: flex; gap: 8px; align-items: center; color: #26374f; font-size: .79rem; font-weight: 600; }
      .submit-panel { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; padding: 19px; margin-top: 18px; }
      .primary, .secondary { min-height: 46px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 9px; padding: 10px 17px; font-size: .9rem; font-weight: 700; }
      .primary { background: #101d33; color: #fff; }
      .primary:disabled { background: #e2e8f0; color: #64748b; cursor: not-allowed; }
      .primary:not(:disabled):hover { background: #334155; }
      .secondary { border: 1px solid #cbd5e1; color: #26374f; background: #fff; margin-top: 16px; }
      button:focus-visible, input:focus-visible, textarea:focus-visible, .results:focus-visible { outline: 3px solid #62748a; outline-offset: 3px; }
      .results { margin-top: 26px; padding: clamp(17px,3vw,30px); scroll-margin-top: 90px; }
      .result-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
      .result-head h2 { margin-top: 8px; }
      .score { padding: 15px 20px; background: #eef4f0; color: #36594c; border-radius: 12px; }
      .score strong { display: block; font-weight: 800; font-size: 2rem; line-height: 1.1; letter-spacing: -.04em; }
      .score span { font-size: .75rem; font-weight: 600; }
      .notice { display: flex; align-items: flex-start; gap: 10px; padding: 14px; margin-top: 20px; border-radius: 10px; border: 1px solid; font-size: .9rem; line-height: 1.5; }
      .notice :global(svg) { flex-shrink: 0; }
      .notice p { margin-top: 5px; }
      .priority-notice { background: #fbf3e5; color: #72501e; border-color: #ead7b5; }
      .neutral-notice { background: #eef4f0; color: #36594c; border-color: #dbe7de; }
      .disclaimer { color: #475569; font-size: .82rem; line-height: 1.6; margin-top: 12px; }
      .result-subhead { font-weight: 800; font-size: 1.1rem; margin: 24px 0 13px; }
      .bars { display: grid; gap: 10px; }
      .bar-row { display: grid; grid-template-columns: minmax(130px,1.2fr) minmax(50px,1fr) minmax(100px,1fr); align-items: center; gap: 10px; font-size: .85rem; }
      .bar-row small { color: #475569; font-size: .78rem; }
      .bar-track { height: 8px; background: #e2e8f0; border-radius: 5px; overflow: hidden; }
      .bar-fill { height: 100%; border-radius: 5px; }
      .full { background: #597d6a; } .partial { background: #a38a5e; }
      .action-list { list-style: decimal; padding-left: 20px; display: grid; gap: 10px; }
      .action-list li { padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: .9rem; }
      .action-list p { color: #475569; line-height: 1.5; margin-top: 5px; }
      .report-panel { margin-top: 24px; border: 1px solid #dce3ea; border-radius: 12px; background: #f8fafc; padding: 17px; display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; }
      .report-panel h3 { font-size: 1.08rem; font-weight: 800; }
      .report-panel .primary { margin-top: 10px; }
      .report-panel label { display: block; font-size: .85rem; font-weight: 700; margin-bottom: 8px; }
      textarea { width: 100%; color: #26374f; background: #fff; border: 1px solid #cbd5e1; border-radius: 9px; padding: 12px; font: inherit; font-size: .82rem; line-height: 1.5; resize: vertical; }
      .copy-feedback { min-height: 22px; margin-top: 6px; color: #36594c; font-size: .82rem; }
      @media (max-width: 750px) { .context-grid, .question-grid, .report-panel { grid-template-columns: minmax(0,1fr); } }
      @media (max-width: 400px) { .answer-grid { grid-template-columns: minmax(0,1fr); } .bar-row { grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: 5px 10px; } .bar-row small { grid-column: 1/-1; } }
    `}</style>
  </>
}
