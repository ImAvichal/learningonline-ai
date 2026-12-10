import Head from 'next/head'
import Link from 'next/link'
import { Logo } from '../components/ui'
import { useAuth } from '../lib/auth'
import NoEnrolmentMessage from '../components/NoEnrolmentMessage'
import { JOURNEY_PRACTICE, JOURNEY_MODULE_IDS } from '../data/journey-practice'
import { MODULES } from '../data/modules'

// Printable companion for existing paid Starting the Journey learners.
// Keep it derived from the same practice activities shown in the course player.
export default function JourneyGuide() {
  const { user, loading } = useAuth()
  const allowed = user && (user.isDevUser || user.tier === 'journey' || user.tier === 'pro')
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading your learning resources…</div>
  if (!allowed) return <NoEnrolmentMessage context="course" />

  return (
    <>
      <Head>
        <title>Starting the Journey — Practical Workbook | LeO AI</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="description" content="Printable practice activities for the twelve Starting the Journey modules." />
      </Head>
      <div className="guidePage">
      <div className="screenTools">
        <Logo size="sm" tone="light" />
        <Link href="/dashboard#home">← Back to dashboard</Link>
        <button type="button" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <main className="workbook">
        <header className="cover">
          <div className="eyebrow" style={{display:"flex",alignItems:"center",gap:6}}><Logo size="xs" linked={false} tone="light" /> / Practical learning series</div>
          <h1>Starting the Journey</h1>
          <p className="subtitle">Your practical AI workbook</p>
          <p className="intro">Twelve applied exercises that turn the course concepts into decisions, test cases and work products. Use fictional or authorised data only.</p>
          <div className="pillRow">
            <span>12 modules</span><span>Self-paced</span><span>Printable A4</span><span>No personal data required</span>
          </div>
          <p className="instructions">How to use: complete one exercise after its module, capture the evidence listed, and revisit the reflection question before moving forward. These are optional activities; your lesson completion is still saved in the course.</p>
        </header>
        <div className="moduleGrid">
          {JOURNEY_MODULE_IDS.map((id, idx) => {
            const exercise = JOURNEY_PRACTICE[id]
            const module = MODULES.find(m => m.id === id)
            return <article className="exercise" key={id}>
              <div className="moduleEyebrow">MODULE {String(module?.number || idx+1).padStart(2,'0')} <span>· {exercise.time}</span></div>
              <h2>{module?.title}</h2>
              <h3>{exercise.title}</h3>
              <p className="objective">{exercise.objective}</p>
              <ol>{exercise.steps.map((step,i) => <li key={i}>{step}</li>)}</ol>
              <div className="evidence"><strong>Produce</strong> {exercise.evidence}</div>
              <div className="reflection"><strong>Reflect</strong> {exercise.reflection}</div>
              <div className="responseArea" aria-label="Notes space">Notes / decisions: <span aria-hidden="true" className="notesLine"/><span aria-hidden="true" className="notesLine"/></div>
            </article>
          })}
        </div>
        <aside className="curriculumFootnote" aria-label="Workbook module numbering note">
          <strong>Module numbering note:</strong> Modules <strong>10 — Responsible AI</strong> and <strong>11 — Sustainability &amp; AI</strong> are part of <strong>The Pro</strong> course. Starting the Journey therefore continues from Module 09 to Module 12 — People, Change &amp; Adoption. Modules 13–16, 18 and 20 are Pro-only; Modules 17 and 19 include Journey foundations and additional Pro lessons. The numbering follows the full curriculum.
        </aside>
        <footer className="guideFooter">LeO AI · Starting the Journey · Practical Workbook · learningonline.ai</footer>
      </main>
      </div>
      <style jsx>{`
        .guidePage { background:#f1f5f9; min-height:100vh; padding:24px 16px 40px; font-family:Arial,Helvetica,sans-serif; color:#142440; color-scheme:light; }
        .screenTools { box-sizing:border-box; max-width:960px; margin:0 auto 16px; display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; gap:12px; padding:14px 18px; background:white; border:1px solid #dbe4ef; border-radius:12px; }
        .screenTools :global(a) { color:#174f8c; font-size:14px; font-weight:700; text-decoration:none; }
        .screenTools button { color:white; background:#174f8c; border:0; border-radius:8px; padding:11px 16px; font-size:14px; font-weight:700; cursor:pointer; }
        .workbook { box-sizing:border-box; width:100%; max-width:960px; margin:0 auto; padding:36px; color:#142440; background:white; border:1px solid #dbe4ef; border-radius:12px; box-shadow:0 4px 24px #122b4b0a; overflow-wrap:break-word; }
        .cover { border-bottom:2px solid #2470c7; padding-bottom:24px; margin-bottom:24px; }
        .eyebrow,.moduleEyebrow { font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#174f8c; }
        h1 { font-size:34px; font-weight:800; letter-spacing:-.6px; line-height:1.2; margin:12px 0 0; color:#142440; }
        .subtitle { color:#174f8c; font-size:21px; line-height:1.4; font-weight:700; margin:6px 0 16px; }
        .intro,.instructions { font-size:15px; line-height:1.65; max-width:750px; color:#334155; }
        .instructions { margin:16px 0 0; }
        .pillRow { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }
        .pillRow span { border-radius:100px; background:#e9f2ff; color:#174f8c; padding:6px 12px; font-size:12px; font-weight:700; }
        .moduleGrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; align-items:stretch; }
        .exercise { box-sizing:border-box; min-width:0; border:1px solid #dbe4ef; border-radius:10px; padding:20px; break-inside:avoid; page-break-inside:avoid; }
        .moduleEyebrow span { color:#475569; letter-spacing:0; }
        h2 { color:#142440; margin:10px 0 4px; font-size:19px; line-height:1.3; font-weight:800; }
        h3 { margin:4px 0 10px; color:#174f8c; font-size:15px; line-height:1.4; font-weight:700; }
        .objective { color:#334155; font-size:14px; line-height:1.6; margin:0 0 12px; }
        ol { list-style:decimal outside; padding-left:23px; margin:0 0 16px; }
        li { color:#25364d; font-size:14px; line-height:1.6; margin:0 0 8px; padding-left:3px; }
        .evidence,.reflection { font-size:13px; line-height:1.6; padding:12px; border-radius:7px; margin-top:10px; }
        .evidence { background:#ecf7f1; color:#224d38; }
        .reflection { background:#eef4ff; color:#244b7d; }
        .evidence strong,.reflection strong { display:block; font-size:11px; text-transform:uppercase; letter-spacing:.6px; margin-bottom:4px; }
        .responseArea { border-top:1px solid #dbe4ef; margin-top:16px; padding-top:10px; color:#475569; font-size:12px; }
        .notesLine { display:block; width:100%; height:22px; border-bottom:1px solid #cbd5e1; }
        .curriculumFootnote { margin-top:24px; padding:14px 16px; border:1px solid #dbe7f5; border-left:3px solid #2470c7; background:#f4f8fd; border-radius:6px; color:#334155; font-size:13px; line-height:1.65; break-inside:avoid; page-break-inside:avoid; }
        .curriculumFootnote strong { color:#174f8c; }
        .guideFooter { margin-top:24px; padding-top:12px; border-top:1px solid #dde5ed; font-size:11px; color:#475569; text-align:center; }
        @page { size:A4; margin:14mm; }
        @media print {
          :global(html),:global(body) { background:white!important; color:#142440!important; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
          .guidePage { padding:0; min-height:0; background:white; }
          .screenTools { display:none!important; }
          .workbook { max-width:none; width:100%; box-shadow:none; border:none; border-radius:0; padding:0; margin:0; }
          .cover { break-after:avoid; padding-bottom:5mm; margin-bottom:5mm; }
          .moduleGrid { display:block; }
          .exercise { padding:5mm; margin-bottom:5mm; border-radius:6px; }
          h1 { font-size:24pt; }
          h2 { font-size:14pt; }
          h3,.subtitle { font-size:12pt; }
          .intro,.instructions,.objective,li,.evidence,.reflection { font-size:10.5pt; line-height:1.45; }
          .responseArea,.curriculumFootnote { font-size:10pt; }
          .notesLine { height:6mm; }
        }
        @media screen and (max-width:750px) {
          .guidePage { padding:12px 10px 24px; }
          .screenTools { padding:12px; }
          .workbook { padding:20px 14px; }
          h1 { font-size:27px; }
          .moduleGrid { grid-template-columns:minmax(0,1fr); }
          .exercise { padding:16px; }
        }
      `}</style>
    </>
  )
}
