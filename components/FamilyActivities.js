import { useState } from 'react'
import { FAMILY_SCENARIOS } from '../data/family-scenarios'

const shell = 'rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-slate-900 shadow-sm'
const btn = 'rounded-lg border border-slate-300 px-4 py-2 font-semibold text-sm text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-60'
const primary = 'rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-sm text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-60'

export function FamilyScenario({ scenario, onAnswer, onNext, nextLabel = 'Next challenge', showReset = true }) {
  const [selected, setSelected] = useState(null)
  const answered = selected !== null
  return <section className={shell} aria-label="Family scenario">
    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Experiment · Challenge · Apply</p>
    <h3 className="mt-2 text-lg font-bold">{scenario.title}</h3>
    <p className="mt-2 text-sm sm:text-base">{scenario.question}</p>
    <div className="mt-4 grid gap-2">
      {scenario.options.map((option, i) => <button key={option} type="button" disabled={answered}
        aria-pressed={selected === i}
        onClick={() => {setSelected(i); if (onAnswer) onAnswer(i === scenario.correct)}}
        className={btn + ' text-left w-full ' + (answered && i === scenario.correct ? 'border-teal-600 bg-teal-50' : selected === i ? 'border-amber-600 bg-amber-50' : '')}>
        {String.fromCharCode(65+i)}. {option}{answered && i === scenario.correct ? ' — Suggested response' : ''}
      </button>)}
    </div>
    {answered && <div className="mt-4 rounded-xl bg-slate-50 p-4" role="status">
      <p className="font-bold text-teal-800">{selected === scenario.correct ? 'Well done!' : 'Something to think about'}</p>
      <p className="mt-1 text-sm">{scenario.explanation}</p>
      <p className="mt-3 text-sm"><strong>Try together:</strong> {scenario.apply}</p>
      <p className="mt-2 text-sm"><strong>Reflect:</strong> What would you do differently next time?</p>
    </div>}
    {answered && <div className="mt-4 flex flex-wrap gap-2">
      {showReset && <button className={btn} type="button" onClick={() => setSelected(null)}>Try again</button>}
      {onNext && <button className={primary} type="button" onClick={onNext}>{nextLabel}</button>}
    </div>}
  </section>
}

export function LessonFamilyActivity({ lessonId }) {
  const scenario = FAMILY_SCENARIOS.find(s => s.id === lessonId)
  return scenario ? <div className="mb-5"><FamilyScenario key={lessonId} scenario={scenario}/></div> : null
}

const CHECKS = [FAMILY_SCENARIOS[1], FAMILY_SCENARIOS[2], FAMILY_SCENARIOS[5]]
export function FamilyAwarenessCheck() {
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [baseline, setBaseline] = useState(null)
  const score = answers.filter(Boolean).length
  const done = index === CHECKS.length
  return <section aria-label="AI awareness check" className="space-y-3">
    <div className={shell}>
      <h2 className="text-xl font-bold">Family AI awareness check</h2>
      <p className="mt-2 text-sm text-slate-600">Three practice questions. Try them now and repeat after learning. This is an informal knowledge check, not a validated assessment. Results stay in this page and reset on refresh.</p>
      <p className="mt-3 text-sm font-semibold">{round === 0 ? 'First attempt' : 'Repeat attempt'} · {done ? 'Complete' : 'Question '+(index+1)+' of '+CHECKS.length}</p>
      <progress className="mt-2 w-full accent-teal-700" aria-label="Challenge progress" max={CHECKS.length} value={index}/>
      {baseline !== null && <p className="mt-2 text-sm">First attempt: {baseline}/{CHECKS.length}</p>}
    </div>
    {!done ? <FamilyScenario key={round+'-'+index} scenario={CHECKS[index]} showReset={false}
      onAnswer={correct=>setAnswers(a=>[...a,correct])} onNext={()=>setIndex(i=>i+1)} nextLabel={index===CHECKS.length-1?'See results':'Next question'}/>
      : <div className={shell} role="status">
        <p className="text-2xl font-bold">Your result: {score}/{CHECKS.length}</p>
        {baseline !== null && <p className="mt-2 text-sm">First attempt: {baseline}/{CHECKS.length}. Discuss what changed; repeated questions may also reflect familiarity.</p>}
        <p className="mt-2 text-sm">Choose one responsible AI habit to practise together.</p>
        <button type="button" className={primary+' mt-4'} onClick={()=>{if(baseline===null)setBaseline(score);setRound(r=>r+1);setIndex(0);setAnswers([])}}>Repeat awareness check</button>
      </div>}
  </section>
}

const RULES = [
  'We follow school rules about AI and explain our own work.',
  'We keep personal information and passwords private.',
  'We check important AI-generated claims against reliable sources.',
  'We use age-appropriate tools with parent or caregiver guidance.',
  'We stop and talk to a trusted adult if AI makes us uncomfortable.',
  'We agree on when and where to use AI and review our rules regularly.'
]
export function FamilyAgreement() {
  const [chosen,setChosen] = useState([])
  function download(){
    const content=['Our Family AI Agreement','','Rules we agreed on:',...chosen.map(i=>'• '+RULES[i]),'','Next family check-in: __________________','Discuss and adapt these rules together.','LeO AI · learningonline.ai'].join('\n')
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='leo-family-ai-agreement.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <section id="family-agreement" className={shell} aria-label="Family AI agreement">
    <h2 className="text-xl font-bold">Build your Family AI Agreement</h2>
    <p className="mt-2 text-sm text-slate-600">Choose rules together. No names or personal details needed. The downloadable text can be printed or edited offline.</p>
    <fieldset className="mt-4 space-y-2"><legend className="sr-only">Choose family rules</legend>
      {RULES.map((rule,i)=><label key={rule} className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm cursor-pointer">
        <input className="mt-0.5 h-4 w-4 accent-teal-700" type="checkbox" checked={chosen.includes(i)} onChange={e=>setChosen(old=>e.target.checked?[...old,i].sort((a,b)=>a-b):old.filter(n=>n!==i))}/><span>{rule}</span>
      </label>)}
    </fieldset>
    <p className="mt-3 text-sm font-medium" aria-live="polite">{chosen.length} of {RULES.length} rules selected</p>
    <div className="mt-3 flex flex-wrap gap-2"><button className={primary} type="button" disabled={!chosen.length} onClick={download}>Download agreement</button><button className={btn} type="button" disabled={!chosen.length} onClick={()=>setChosen([])}>Clear choices</button></div>
  </section>
}
