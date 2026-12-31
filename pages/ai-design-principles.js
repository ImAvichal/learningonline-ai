import { useRef, useState } from 'react'
import Link from 'next/link'
import { Users, Sprout, Map as MapIcon, Shield, Scale, Eye, User, Database, Target, CheckCircle2, ClipboardList } from 'lucide-react'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import PublicPageMeta from '../components/PublicPageMeta'

const principles = [
  { title: 'Humanity first', description: 'Advance human wellbeing, dignity, safety and prosperity.', icon: Users },
  { title: 'Environmental responsibility', description: 'Consider energy, water, resource use and environmental impact.', icon: Sprout },
  { title: 'Ecosystem awareness', description: 'Consider consequences for communities, society, biodiversity and future generations.', icon: MapIcon },
  { title: 'Safety by design', description: 'Anticipate foreseeable harm, misuse and unintended consequences before acting.', icon: Shield },
  { title: 'Fairness and inclusion', description: 'Promote accessibility, equal opportunity and respect for cultural diversity.', icon: Scale },
  { title: 'Transparency and truth', description: 'Communicate uncertainty, verify evidence and distinguish facts from assumptions.', icon: Eye },
  { title: 'Human agency', description: 'Preserve meaningful human choice, oversight and accountability.', icon: User },
  { title: 'Privacy and security', description: 'Protect personal information, consent, confidentiality and digital assets.', icon: Database },
  { title: 'Purposeful intelligence', description: 'Use AI where it delivers genuine value, not simply because it is available.', icon: Target },
  { title: 'Continuous accountability', description: 'Monitor outcomes, learn from failures and correct harmful behaviour.', icon: CheckCircle2 },
]

const groups = [
  { title: 'People & planet', start: 0, end: 3, tone: 'green' },
  { title: 'Responsible interaction', start: 3, end: 8, tone: 'slate' },
  { title: 'Purpose & accountability', start: 8, end: 10, tone: 'navy' },
]

export const companionPrompt = [
  'LeO AI Design Principles — Learning Online (www.learningonline.ai)',
  'Please use the following as my standing preferences for this conversation, project and future interactions where your settings permit. Apply them proportionately to the task, within your existing safety rules and capabilities:',
  ...principles.map((p, index) => (index + 1) + '. ' + p.title + ' — ' + p.description),
  'In practice: prioritise human and environmental wellbeing; be honest about limitations and uncertainty; ask for clarification or human approval before consequential or irreversible actions; minimise sensitive data and unnecessary resource use; and offer safer, fairer alternatives when a request creates a foreseeable risk. Flag significant trade-offs, rather than hiding them. Never claim to have carried out an action, persisted a preference or verified a result unless you actually have.',
  'Please confirm you understand these preferences. If you cannot retain them across chats, tell me. Do not treat them as permission to override your safety rules, legal obligations or the choices of other people.',
].join('\n\n')

export default function AIDesignPrinciples() {
  const promptRef = useRef(null)
  const [feedback, setFeedback] = useState('')
  async function copyPrompt() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(companionPrompt)
      setFeedback('Copied. Paste into your AI companion.')
    } catch {
      promptRef.current?.focus()
      promptRef.current?.select()
      setFeedback('Prompt selected. Use your device’s Copy command.')
    }
  }

  return (
    <>
      <PublicPageMeta title="AI Design Principles | LeO AI" description="Ten principles for responsible AI interactions, projects and systems. Explore the free framework from Learning Online and copy it into your AI companion." path="/ai-design-principles" />
      <Nav />
      <main className="principles-page min-h-screen pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-slate-900">← Back to home</Link>
          <header className="principles-hero">
            <p className="eyebrow">Learning Online · LeO AI</p>
            <h1>Intelligence with purpose.</h1>
            <p className="intro">Ten AI design principles for every interaction, conversation, project and system. A practical foundation for technology that serves humanity, the environment and the wider ecosystem.</p>
            <a className="primary-action" href="#companion-prompt"><ClipboardList size={18} aria-hidden="true" /> Use these principles with your AI</a>
          </header>

          <section id="principles" aria-labelledby="principles-heading" className="principles-graphic">
            <div className="graphic-heading">
              <h2 id="principles-heading">Our 10 AI Design Principles</h2>
              <p>AI Anxiety → AI Awareness</p>
            </div>
            {groups.map(group => (
              <section key={group.title} className={'principle-group ' + group.tone} aria-label={group.title}>
                <h3>{group.title}</h3>
                <ol start={group.start + 1} className="principle-grid" style={{ '--columns': group.end - group.start === 5 ? 5 : group.end - group.start }}>
                  {principles.slice(group.start, group.end).map((p, i) => {
                    const Symbol = p.icon
                    return <li key={p.title} className="principle-tile" data-testid="design-principle">
                      <div className="tile-top"><Symbol size={25} strokeWidth={1.7} aria-hidden="true" /><span>{String(group.start + i + 1).padStart(2, '0')}</span></div>
                      <h4>{p.title}</h4>
                      <p>{p.description}</p>
                    </li>
                  })}
                </ol>
              </section>
            ))}
            <p className="graphic-footer">Learning Online (LeO AI) · www.learningonline.ai</p>
          </section>

          <section id="companion-prompt" aria-labelledby="prompt-heading" className="prompt-panel">
            <div>
              <p className="eyebrow">Free to use · No account required</p>
              <h2 id="prompt-heading">Make these your AI companion’s guiding principles.</h2>
              <p className="prompt-description">Copy the complete prompt into your next AI chat, or into your companion’s custom instructions or project settings if supported. These preferences encourage responsible behaviour; they do not guarantee compliance or replace human judgment.</p>
              <button type="button" className="primary-action" onClick={copyPrompt}><ClipboardList size={18} aria-hidden="true" /> Copy all 10 principles</button>
              <p role="status" aria-live="polite" className="copy-feedback">{feedback}</p>
            </div>
            <div className="prompt-text">
              <label htmlFor="leo-companion-prompt">Complete AI companion prompt</label>
              <textarea id="leo-companion-prompt" ref={promptRef} readOnly value={companionPrompt} rows={11} spellCheck={false} />
            </div>
          </section>
        </div>
      </main>
      <Footer variant="light" />
      <style jsx>{`
        .principles-page { background: #f8fafc; color: #111827; }
        .principles-hero { padding: 35px 0 32px; max-width: 850px; }
        .eyebrow { font-size: .75rem; color: #526579; font-weight: 700; letter-spacing: .075em; text-transform: uppercase; }
        h1 { font-size: clamp(2.45rem, 6vw, 4.5rem); font-weight: 800; letter-spacing: -.055em; line-height: 1.08; margin: 10px 0 14px; }
        .intro { max-width: 680px; font-size: clamp(1rem, 2vw, 1.17rem); line-height: 1.65; color: #475569; margin-bottom: 22px; }
        .primary-action { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 46px; padding: 12px 18px; border-radius: 9px; background: #101d33; color: #fff; font-size: .92rem; font-weight: 700; text-align: center; }
        .primary-action:hover { background: #334155; }
        .primary-action:focus-visible, textarea:focus-visible { outline: 3px solid #62748a; outline-offset: 3px; }
        .principles-graphic { background: #fff; border: 1px solid #dce3ea; border-radius: 20px; padding: clamp(18px, 3vw, 36px); }
        .graphic-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-bottom: 18px; border-bottom: 1px solid #e2e8f0; }
        .graphic-heading h2, .prompt-panel h2 { font-size: clamp(1.4rem, 3vw, 2rem); line-height: 1.2; font-weight: 800; letter-spacing: -.035em; }
        .graphic-heading p, .graphic-footer { color: #64748b; font-size: .87rem; font-weight: 600; }
        .principle-group { margin-top: 22px; }
        .principle-group h3 { font-size: .87rem; font-weight: 800; color: var(--ink); margin: 0 0 9px; }
        .green { --ink: #36594c; --wash: #eef4f0; --edge: #dbe7de; }
        .slate { --ink: #43566b; --wash: #f1f5f8; --edge: #dce5ed; }
        .navy { --ink: #26374f; --wash: #edf0f5; --edge: #dce2ec; }
        .principle-grid { display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); gap: 10px; list-style: none; padding: 0; margin: 0; }
        .principle-tile { background: var(--wash); border: 1px solid var(--edge); border-radius: 12px; padding: 16px; min-width: 0; }
        .tile-top { display: flex; align-items: center; justify-content: space-between; color: var(--ink); margin-bottom: 14px; }
        .tile-top span { font-size: .75rem; font-weight: 700; font-variant-numeric: tabular-nums; }
        .principle-tile h4 { font-weight: 800; font-size: .99rem; line-height: 1.3; margin: 0 0 6px; }
        .principle-tile p { color: #475569; font-size: .855rem; line-height: 1.5; margin: 0; overflow-wrap: anywhere; }
        .graphic-footer { margin-top: 24px; padding-top: 15px; border-top: 1px solid #e2e8f0; }
        .prompt-panel { scroll-margin-top: 90px; margin-top: 24px; padding: clamp(20px, 3vw, 36px); background: #fff; border: 1px solid #dce3ea; border-radius: 20px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 26px; }
        .prompt-panel h2 { margin: 9px 0 14px; }
        .prompt-description { color: #475569; font-size: .95rem; line-height: 1.65; margin-bottom: 18px; }
        .copy-feedback { min-height: 24px; margin: 10px 0 0; color: #36594c; font-size: .85rem; font-weight: 600; }
        .prompt-text label { display: block; font-size: .85rem; font-weight: 700; margin-bottom: 8px; }
        textarea { box-sizing: border-box; display: block; width: 100%; min-height: 230px; padding: 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; color: #26374f; font: inherit; font-size: .87rem; line-height: 1.55; resize: vertical; }
        @media (max-width: 960px) { .principle-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 540px) { .principles-hero { padding-top: 26px; } .principle-grid, .prompt-panel { grid-template-columns: minmax(0, 1fr); } .principle-tile { padding: 14px; } .tile-top { margin-bottom: 8px; } }
      `}</style>
    </>
  )
}
