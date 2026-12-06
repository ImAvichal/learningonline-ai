import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { Nav, Card } from '../components/ui'
import Footer from '../components/Footer'
const items = [
 ['Task awareness','I can identify repetitive tasks in my role and distinguish them from work requiring human judgement.','List ten recurring tasks and identify two low-risk candidates for AI assistance.'],
 ['Practical workflows','I can use AI to complete a real work task with clear instructions and context.','Build one workflow using synthetic or approved information and compare its output with your usual process.'],
 ['Verification','I check AI outputs against reliable evidence before using them.','Create a checklist for accuracy, sources, assumptions and human approval.'],
 ['Responsible use','I understand my employer’s AI policy and protect confidential information.','Review your workplace policy and identify approved tools and prohibited data.'],
 ['Demonstrating value','I can explain the measurable benefits and limitations of an AI-assisted workflow.','Record time, quality and errors before and after a small controlled trial.'],
 ['Adaptability','I have a plan to develop skills as my role and AI tools evolve.','Choose one skill to practise each week for the next month.']
]
export default function CareerReadiness(){
 const [answers,setAnswers]=useState({})
 const [show,setShow]=useState(false)
 const complete=items.every((_,i)=>answers[i]!==undefined)
 const score=Object.values(answers).reduce((a,b)=>a+b,0)
 return <><Head><title>Free AI Career Readiness Assessment | LeO AI</title><meta name="description" content="Reflect on your AI skills and build a practical career development plan."/></Head><Nav/><main className="max-w-3xl mx-auto px-6 pt-28 pb-16">
 <p className="text-blue-bright font-bold text-sm mb-3">THE AI-READY PROFESSIONAL</p><h1 className="font-display font-black text-4xl mb-4">How ready are you for AI at work?</h1>
 <p className="text-muted mb-8">Six questions to identify your next learning priorities. Free, no sign-up required. Your answers stay in this page and are not submitted by this assessment. This is a self-reflection tool, not a validated prediction of job loss or employability.</p>
 <form onSubmit={e=>{e.preventDefault();if(complete)setShow(true)}}>
 {items.map(([title,q],i)=><fieldset key={title} className="border border-white/10 rounded-xl p-5 mb-4"><legend className="font-bold px-2">{i+1}. {title}</legend><p className="mb-4">{q}</p><div className="flex flex-wrap gap-4">{['Not yet','Sometimes','Consistently'].map((label,n)=><label key={label} className="flex items-center gap-2 text-sm"><input required type="radio" name={'q'+i} checked={answers[i]===n} onChange={()=>{setAnswers(a=>({...a,[i]:n}));setShow(false)}}/>{label}</label>)}</div></fieldset>)}
 <button disabled={!complete} className="bg-blue text-white rounded-lg px-6 py-3 font-bold disabled:opacity-50" type="submit">Build my action plan</button>
 </form>
 {show&&<section aria-live="polite" className="mt-8"><Card className="p-6"><h2 className="font-bold text-2xl mb-3">Your personal action plan</h2><p className="mb-4">Self-assessment: {score} of 12 points. Use this as a starting point, not a professional benchmark.</p><ol className="space-y-4">{items.map(([title,q,action],i)=>({title,action,n:answers[i]})).sort((a,b)=>a.n-b.n).map(({title,action})=><li key={title}><strong>{title}</strong><p className="text-muted">{action}</p></li>)}</ol><div className="flex flex-wrap gap-4 mt-6"><Link href="/pricing" className="bg-blue text-white rounded-lg px-5 py-3 font-bold">Explore Starting the Journey</Link><button type="button" onClick={()=>window.print()} className="border rounded-lg px-5 py-3">Print my plan</button></div></Card></section>}
 </main><Footer variant="dark"/></>
}
