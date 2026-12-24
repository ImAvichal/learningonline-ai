import PublicPageMeta from '../components/PublicPageMeta'
import Link from 'next/link'
import { useState, useRef } from 'react'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import { trackFunnelStep } from '../lib/gtm'

const questions = [
  ['How often do you repeat the same steps?', 'Repeatable steps', 'Map one recurring process. Mark the exceptions that need a person.'],
  ['How much of your work uses digital inputs such as documents, tickets or spreadsheets?', 'Digital inputs', 'Use a fictional document to test an AI summary. Check every claim against the source.'],
  ['How often could someone follow written rules to make the same decisions?', 'Rule-based decisions', 'Write down three borderline cases and specify when a colleague should escalate them.'],
  ['How often can you check the result against a clear checklist?', 'Easy verification', 'Build a quality checklist and test it on five sample outputs, including one with a subtle error.'],
  ['How often does your work require building trust, coaching or negotiating?', 'Relationships', 'Practise a difficult conversation with a colleague and ask what helped build trust.', true],
  ['How often do you need to act in unpredictable physical surroundings?', 'On-site judgement', 'Document a situation where local conditions changed your plan and explain why.', true]
]
const choices = ['Rarely', 'Sometimes', 'Often', 'Almost always']
function assess(answers) {
  const scores = questions.map((q,i) => q[3] ? 3 - answers[i] : answers[i])
  const total = scores.reduce((a,b) => a+b, 0)
  return {
    level: total < 6 ? 'Lower' : total < 12 ? 'Moderate' : 'Higher',
    total,
    drivers: questions.filter((q,i) => !q[3] && scores[i]>=2),
    strengths: questions.filter((q,i) => q[3] && scores[i]<=1)
  }
}

export default function CareerRisk() {
  const [answers,setAnswers] = useState({})
  const [result,setResult] = useState(null)
  const heading = useRef(null)
  const count = Object.keys(answers).length
  function changeView(value) {
    if (value) trackFunnelStep('assessment_completed', 'career_risk')
    setResult(value)
    requestAnimationFrame(() => {
      heading.current.focus()
      heading.current.scrollIntoView({block:'start'})
    })
  }
  return <>
    <PublicPageMeta title="Free AI Career Risk Assessment | LeO AI" description="Take a free six-question self-check on AI task automation exposure. Identify strengths, areas to develop and one practical step for your working week." path="/career-risk-assessment" />
    <Nav/>
    <main className="leo-intelligence pt-28 pb-16 px-4" style={{background:'#f8fafc',color:'#111827'}}>
      <div className="max-w-3xl mx-auto">
        <p className="text-sm font-semibold text-indigo-700">Free · 6 questions · No account needed</p>
        <h1 ref={heading} tabIndex={-1} className="scroll-mt-28 font-display font-bold tracking-tight text-4xl md:text-5xl my-4">AI Career Risk Assessment</h1>
        <p className="mb-6">Think about a typical week. This self-check estimates how easily AI could automate parts of your work. It cannot predict whether you’ll lose your job.</p>
        {!result ? <form onSubmit={e=>{e.preventDefault(); if(count===questions.length) changeView(assess(answers))}}>
          <div className="flex items-center gap-4 mb-4">
            <progress className="flex-1 min-w-0 accent-indigo-600" aria-label="Questions answered" value={count} max={questions.length}/>
            <span aria-live="polite">{count} of {questions.length}</span>
          </div>
          {questions.map(([question],i)=><fieldset key={question} className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 min-w-0">
            <legend className="sr-only">{question}</legend>
            <p aria-hidden="true" className="font-semibold mb-4">{i+1}. {question}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {choices.map((choice,j)=><label key={choice} className={'cursor-pointer rounded-xl border p-3 text-sm flex items-center gap-2 '+(answers[i]===j?'bg-indigo-50 border-indigo-600 text-indigo-900':'border-slate-300')}>
                <input type="radio" name={'question'+i} value={j} required checked={answers[i]===j} onChange={()=>{trackFunnelStep('assessment_started', 'career_risk');setAnswers(prev=>({...prev,[i]:j}))}}/>{choice}
              </label>)}
            </div>
          </fieldset>)}
          <button className="w-full rounded-xl bg-indigo-700 text-white font-semibold py-4">See my results →</button>
          <p className="text-sm mt-3">Your answers are scored in this browser and clear when you reload.</p>
        </form> : <section aria-live="polite" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-2xl font-bold text-indigo-800">{result.level} task automation exposure · {result.total}/18</h2>
          <p>{result.drivers.length ? 'Factors increasing exposure include '+result.drivers.map(q=>q[1].toLowerCase()).join(' and ')+'.' : 'You reported few routine or easily checked tasks. Look for smaller steps where AI can help.'}</p>
          {result.strengths.length>0 && <p>Skills to build on include {result.strengths.map(q=>q[1].toLowerCase()).join(' and ')}.</p>}
          <h3 className="text-xl font-semibold">Try this week</h3>
          <ul className="list-disc pl-5 space-y-2">{[...result.drivers,...result.strengths].map(q=><li key={q[1]}>{q[2]}</li>)}
            <li>Track time spent on one task for five days. Separate preparation from decisions you need to own.</li>
          </ul>
          <details><summary className="cursor-pointer font-semibold">How the score works</summary>
            <p className="mt-2">The first four answers score 0 to 3 from rarely to almost always. The last two score in reverse because relationships and unpredictable settings can make automation harder. Each question counts equally. Lower is 0–5, moderate 6–11 and higher 12–18. These are illustrative thresholds. Employer decisions, robotics and labour demand can change actual outcomes.</p>
          </details>
          <Link className="block text-indigo-700 font-semibold underline" href="/career-readiness">Explore learning options with Career Intelligence →</Link>
          <div className="flex flex-wrap gap-5"><button onClick={()=>changeView(null)}>Edit answers</button>
          <button onClick={()=>{setAnswers({});changeView(null)}}>Start again</button></div>
        </section>}
        <section aria-label="Related career learning" className="mt-8 border-t border-slate-200 pt-6">
          <h2 className="text-xl font-bold mb-3">What should I learn after the assessment?</h2>
          <p className="mb-4">Task exposure is not the same as job loss. Once you know which parts of your role are repetitive, digital or easier to verify, use the next resources to build a practical learning plan around the work you actually do.</p>
          <ul className="space-y-2 text-indigo-700 font-semibold">
            <li><Link href="/career-readiness" className="underline">Explore your AI career readiness</Link></li>
            <li><Link href="/preview" className="underline">Try free AI lessons</Link></li>
            <li><Link href="/curriculum" className="underline">Inspect the professional AI course syllabus</Link></li>
          </ul>
        </section>
      </div>
    </main>
    <Footer/>
  </>
}
