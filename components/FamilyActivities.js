import { useState } from 'react'
import { Compass, Search, ShieldCheck, Sparkles, Trophy, BookOpen, MessageCircle, Lock, Lightbulb, Heart, Check, ArrowRight, RotateCcw } from 'lucide-react'
import { FAMILY_SCENARIOS } from '../data/family-scenarios'

const shell = 'rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-slate-900 shadow-sm'
const btn = 'rounded-lg border border-slate-300 px-4 py-2 font-semibold text-sm text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-60'
const primary = 'rounded-xl bg-indigo-700 px-4 py-3 font-semibold text-sm text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-60'

const MISSIONS = [
  {icon:Compass, label:'Pattern explorer', bg:'#e0e7ff', ink:'#3730a3'},
  {icon:BookOpen, label:'Homework hero', bg:'#e0e7ff', ink:'#3730a3'},
  {icon:Search, label:'Fact detective', bg:'#fef3c7', ink:'#92400e'},
  {icon:Heart, label:'Kindness champion', bg:'#fce7f3', ink:'#9d174d'},
  {icon:MessageCircle, label:'Conversation starter', bg:'#e0f2fe', ink:'#075985'},
  {icon:ShieldCheck, label:'Privacy protector', bg:'#ccfbf1', ink:'#115e59'},
  {icon:Lock, label:'Boundary builder', bg:'#ede9fe', ink:'#5b21b6'},
  {icon:Lightbulb, label:'Future explorer', bg:'#fef3c7', ink:'#92400e'},
  {icon:Heart, label:'Safety champion', bg:'#fce7f3', ink:'#9d174d'}
]
function MissionIcon({mission, size=44}) { const Icon=mission.icon; return <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-2xl" style={{width:size,height:size,background:mission.bg,color:mission.ink}}><Icon size={size*.52}/></span> }


export function FamilyScenario({ scenario, onAnswer, onNext, nextLabel = 'Next challenge', showReset = true }) {
  const [selected, setSelected] = useState(null)
  const answered = selected !== null
  const mission = MISSIONS[Number(scenario.id.split('l')[1])-1] || MISSIONS[0]
  return <section className={shell + ' relative overflow-hidden'} aria-label="Family scenario">
    <div className="flex items-center gap-3 mb-4"><MissionIcon mission={mission}/><div><p className="text-xs font-bold uppercase tracking-wider" style={{color:mission.ink}}>Mission · {mission.label}</p><h3 className="mt-1 text-xl font-bold">{scenario.title}</h3></div></div>
    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-600"><MessageCircle size={14} aria-hidden="true"/> Discuss together, then choose your move.</div>
    <p className="mt-2 text-sm sm:text-base">{scenario.question}</p>
    <div className="mt-4 grid gap-2">
      {scenario.options.map((option, i) => <button key={option} type="button" disabled={answered}
        aria-pressed={selected === i}
        onClick={() => {setSelected(i); if (onAnswer) onAnswer(i === scenario.correct)}}
        className={'group flex items-center gap-3 rounded-xl border-2 p-3 text-left w-full text-sm sm:text-base font-medium text-slate-800 motion-safe:transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 '+(answered && i === scenario.correct ? 'border-teal-600 bg-teal-50' : selected === i ? 'border-amber-500 bg-amber-50' : answered ? 'border-slate-200 bg-white opacity-70' : 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 motion-safe:hover:-translate-y-0.5')}>
        <span aria-hidden="true" className="shrink-0 grid h-8 w-8 place-items-center rounded-lg bg-slate-100 font-bold text-slate-700">{answered && i===scenario.correct ? <Check size={17}/> : String.fromCharCode(65+i)}</span><span>{option}{answered && i === scenario.correct ? ' — Suggested response' : ''}</span>
      </button>)}
    </div>
    {answered && <div className="mt-4 rounded-xl border p-4" style={{background:selected===scenario.correct?'#ecfdf5':'#fffbeb',borderColor:selected===scenario.correct?'#99f6e4':'#fde68a'}} role="status">
      <p className="flex gap-2 items-center font-bold text-teal-800"><Sparkles size={18} aria-hidden="true"/>{selected === scenario.correct ? 'Well done!' : 'New clue discovered!'}</p>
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
      <div className="flex items-center gap-3"><MissionIcon mission={{icon:Compass,bg:'#e0e7ff',ink:'#3730a3'}}/><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Adventure 01 · Three missions</p><h2 className="text-xl font-bold">Family AI awareness check</h2></div></div>
      <p className="mt-2 text-sm text-slate-600">Three practice questions. Try them now and repeat after learning. This is an informal knowledge check, not a validated assessment. Results stay in this page and reset on refresh.</p>
      <p className="mt-3 text-sm font-semibold">{round === 0 ? 'First attempt' : 'Repeat attempt'} · {done ? 'Complete' : 'Question '+(index+1)+' of '+CHECKS.length}</p>
      <progress className="mt-2 w-full accent-teal-700" aria-label="Challenge progress" max={CHECKS.length} value={index}/>
      <div className="mt-4 grid grid-cols-3 gap-2">{CHECKS.map((q,i)=>{const m=MISSIONS[Number(q.id.split('l')[1])-1];return <div key={q.id} className="rounded-xl border p-2 sm:p-3 text-center" style={{borderColor:i===index?'#6366f1':'#e2e8f0',background:i===index?'#eef2ff':'#fff'}}><MissionIcon mission={m} size={36}/><p className="mt-2 text-xs font-bold">{m.label}</p><p className="mt-1 text-xs text-slate-600">{i<index?'✓ Explored':i===index?'Your mission':'Up next'}</p></div>})}</div>
      {baseline !== null && <p className="mt-2 text-sm">First attempt: {baseline}/{CHECKS.length}</p>}
    </div>
    {!done ? <FamilyScenario key={round+'-'+index} scenario={CHECKS[index]} showReset={false}
      onAnswer={correct=>setAnswers(a=>[...a,correct])} onNext={()=>setIndex(i=>i+1)} nextLabel={index===CHECKS.length-1?'See results':'Next question'}/>
      : <div className={shell+' text-center'} role="status">
        <div className="relative mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full" style={{background:'#fef3c7',color:'#92400e'}}><Trophy size={42} aria-hidden="true"/><Sparkles className="absolute right-0 top-0" size={24} aria-hidden="true"/></div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Adventure completed</p><h3 className="mt-2 text-2xl font-bold">You explored all three missions!</h3><p className="mt-2 text-xl font-bold">Your result: {score}/{CHECKS.length}</p><p className="mt-2 text-sm text-slate-600">Every answer is a chance to learn. Take your new skills into the real world.</p>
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
    <div className="flex items-center gap-3"><MissionIcon mission={{icon:ShieldCheck,bg:'#ccfbf1',ink:'#115e59'}}/><div><p className="text-xs font-bold uppercase tracking-wider text-teal-700">Adventure 03 · Your team charter</p><h2 className="text-xl font-bold">Build your Family AI Agreement</h2></div></div>
    <p className="mt-2 text-sm text-slate-600">Choose rules together. No names or personal details needed. The downloadable text can be printed or edited offline.</p>
    <fieldset className="mt-4 space-y-2"><legend className="sr-only">Choose family rules</legend>
      {RULES.map((rule,i)=><label key={rule} className="flex items-start gap-3 rounded-xl border-2 p-3 text-sm cursor-pointer transition-colors" style={{borderColor:chosen.includes(i)?'#0d9488':'#e2e8f0',background:chosen.includes(i)?'#f0fdfa':'#fff'}}>
        <input className="mt-0.5 h-4 w-4 accent-teal-700" type="checkbox" checked={chosen.includes(i)} onChange={e=>setChosen(old=>e.target.checked?[...old,i].sort((a,b)=>a-b):old.filter(n=>n!==i))}/><span>{rule}</span>
      </label>)}
    </fieldset>
    <p className="mt-3 text-sm font-medium" aria-live="polite">{chosen.length} of {RULES.length} rules selected</p>
    <div className="mt-3 flex flex-wrap gap-2"><button className={primary} type="button" disabled={!chosen.length} onClick={download}>Download agreement</button><button className={btn} type="button" disabled={!chosen.length} onClick={()=>setChosen([])}>Clear choices</button></div>
  </section>
}

const DETECTIVE_CASES = [
 {title:'The overconfident homework bot', message:'The capital of Australia is Sydney. I am absolutely certain!', options:['Trust the confident answer','Check a reliable geography source'], correct:1, explanation:'Confidence is not evidence. Canberra is the capital of Australia.'},
 {title:'The friendly sign-up bot', message:'Tell me your full name, school and home address so we can be best friends.', options:['Keep personal information private and ask an adult','Send the details to make the bot happy'], correct:0, explanation:'A chatbot is not a real friend. Keep identifying information private.'},
 {title:'The shortcut machine', message:'I wrote your entire assignment. Just submit it as your own!', options:['Hand it in without reading it','Use AI for hints, follow school rules and do your own thinking'], correct:1, explanation:'Learning is about understanding. Follow school rules and be transparent about AI use.'}
]
export function AIDetective() {
 const [idx,setIdx]=useState(0)
 const [selected,setSelected]=useState(null)
 const current=DETECTIVE_CASES[idx]
 const done=idx===DETECTIVE_CASES.length
 return <section id="ai-detective" className={shell} aria-label="AI detective game">
  <div className="flex items-center gap-3"><MissionIcon mission={{icon:Search,bg:'#fef3c7',ink:'#92400e'}}/><div><p className="text-xs font-bold uppercase tracking-wider text-amber-800">Adventure 02 · Spot the problem</p><h2 className="text-xl font-bold">AI Detective</h2></div></div>
  <p className="mt-3 text-sm text-slate-600">Three fictional chatbot messages. Can your family figure out what to do? These are scripted examples, not live AI.</p>
  {done ? <div className="mt-4 rounded-xl bg-amber-50 p-5 text-center" role="status"><Trophy className="mx-auto text-amber-800" size={36} aria-hidden="true"/><h3 className="mt-2 font-bold text-xl">Case closed!</h3><p className="mt-2 text-sm">You investigated all three cases. Remember: question, check, protect.</p><button type="button" className={btn+' mt-3'} onClick={()=>{setIdx(0);setSelected(null)}}>Play again</button></div> :
   <div className="mt-4">
    <p className="text-xs font-bold text-amber-800">CASE {idx+1} OF {DETECTIVE_CASES.length}</p>
    <h3 className="mt-1 font-bold">{current.title}</h3>
    <div className="mt-3 flex gap-2 items-start"><span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-800"><MessageCircle size={18}/></span><div className="rounded-2xl rounded-tl-sm bg-slate-100 border border-slate-200 p-4"><p className="text-xs font-bold text-indigo-700">Fictional AI bot</p><p className="mt-1 text-sm">{current.message}</p></div></div>
    <div className="mt-4 grid gap-2">{current.options.map((option,i)=><button type="button" key={option} disabled={selected!==null} onClick={()=>setSelected(i)} className={btn+' text-left '+(selected!==null&&i===current.correct?'border-teal-600 bg-teal-50':selected===i?'border-amber-600 bg-amber-50':'')}>{option}</button>)}</div>
    {selected!==null&&<div className="mt-3 rounded-xl bg-amber-50 p-4" role="status"><p className="font-bold">{selected===current.correct?'Clue solved!':'A clue worth remembering'}</p><p className="mt-1 text-sm">{current.explanation}</p><button type="button" className={primary+' mt-3'} onClick={()=>{setIdx(i=>i+1);setSelected(null)}}>{idx===DETECTIVE_CASES.length-1?'Close case':'Next case'}</button></div>}
   </div>}
 </section>
}
